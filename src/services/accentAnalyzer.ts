export type WordMatchStatus = 'matched' | 'close' | 'missed';

export interface WordAnalysis {
  targetWord: string;
  cleanWord: string;
  heardWord: string | null;
  status: WordMatchStatus;
  similarity: number;
  accentFeature: string | null;
  coachingTip: string | null;
}

export interface AudioDynamics {
  durationSec: number;
  peakCount: number;
  dynamicRangeScore: number; // 0-100 stress contrast from RMS peaks vs baseline
  avgRms: number;
}

export interface AccentEvaluationResult {
  transcript: string;
  alternatives: string[];
  overallScore: number;
  wordAccuracyScore: number;
  phoneticConfidenceScore: number;
  rhythmScore: number;
  wordsPerMinute: number;
  verdictLabel: string;
  verdictSummary: string;
  wordBreakdown: WordAnalysis[];
  detectedPitfalls: string[];
}

interface AccentRuleSpec {
  feature: string;
  tip: string;
  regex: RegExp;
}

const AMERICAN_RULE_PATTERNS: AccentRuleSpec[] = [
  {
    feature: 'Flap T [ɾ]',
    tip: 'Softly tap the ridge behind top teeth like a fast "d" (e.g. "wadder", "bedder").',
    regex: /[aeiouy]tt?[aeiouy]/i
  },
  {
    feature: 'Clean TH /θ, ð/',
    tip: 'Place tongue tip gently 2mm between front teeth—never replace with "t" or "d".',
    regex: /th/i
  },
  {
    feature: 'American R /ɹ, ɝ/',
    tip: 'Pull/bunch tongue back without touching the roof of your mouth; pronounce every R.',
    regex: /r/i
  },
  {
    feature: 'V vs W contrast',
    tip: 'Touch top teeth to bottom lip for V; round lips cleanly with no teeth touch for W.',
    regex: /[vw]/i
  },
  {
    feature: 'Schwa /ə/ reduction',
    tip: 'Relax unstressed syllables to a quick "uh" instead of pronouncing every written vowel.',
    regex: /^(to|for|the|a|an|and|of|can|today|support|banana|comfortable|compelling|resilient|hesitate)$/i
  },
  {
    feature: 'Flat /æ/ or Open /ɑː/',
    tip: 'Keep A forward & flat in words like "ask/fast/cat", and drop jaw wide on short O ("coffee/hot/stop").',
    regex: /(ask|fast|cat|hat|hot|stop|coffee|water|ballpark|pragmatic|candid)/i
  }
];

// Known non-native substitutions that en-US speech recognition often transcribes
const PITFALL_SUBSTITUTIONS: Array<{
  expected: RegExp;
  heard: RegExp;
  message: string;
}> = [
  {
    expected: /^th/i,
    heard: /^(t|d|s|z)/i,
    message: 'TH sounded like T/D/S. Put your tongue tip lightly between your teeth before blowing air.'
  },
  {
    expected: /^v/i,
    heard: /^w/i,
    message: 'V sounded like W. Touch your top teeth to your bottom lip before voicing.'
  },
  {
    expected: /^w/i,
    heard: /^v/i,
    message: 'W sounded like V. Push lips into a tight small circle with zero teeth contact.'
  },
  {
    expected: /r$/i,
    heard: /(a|ah|uh)$/i,
    message: 'Final R dropped. Keep your tongue pulled back at the end of the word (rhotic American R).'
  },
  {
    expected: /^leave$/i,
    heard: /^live$/i,
    message: 'Stretched vowel /iː/ sounded short (/ɪ/). Smile slightly and hold "leave" longer.'
  },
  {
    expected: /^live$/i,
    heard: /^leave$/i,
    message: 'Short vowel /ɪ/ sounded stretched (/iː/). Relax your lips and keep "live" quick.'
  }
];

export function tokenizeText(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function cleanToken(token: string): string {
  return token.toLowerCase().replace(/[^a-z0-9']/g, '');
}

export function levenshteinSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 100;
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return Math.max(0, Math.round((1 - dp[m][n] / Math.max(m, n)) * 100));
}

// Align target words against spoken words using DP so skipped/extra words stay synced
function alignWords(targetClean: string[], spokenClean: string[]): Array<string | null> {
  const m = targetClean.length;
  const n = spokenClean.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const sim = levenshteinSimilarity(targetClean[i - 1], spokenClean[j - 1]);
      const matchBonus = sim >= 70 ? sim : -30;
      dp[i][j] = Math.max(
        dp[i - 1][j - 1] + matchBonus,
        dp[i - 1][j],
        dp[i][j - 1]
      );
    }
  }

  const alignedIdx: Array<number | null> = Array(m).fill(null);
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    const sim = levenshteinSimilarity(targetClean[i - 1], spokenClean[j - 1]);
    const matchBonus = sim >= 70 ? sim : -30;
    if (dp[i][j] === dp[i - 1][j - 1] + matchBonus && sim >= 40) {
      alignedIdx[i - 1] = j - 1;
      i--;
      j--;
    } else if (dp[i][j] === dp[i - 1][j]) {
      i--;
    } else {
      j--;
    }
  }

  // Fill 1-to-1 substituted words sitting cleanly between anchored neighbors (e.g. "this" -> "dis")
  const usedSpoken = new Set(alignedIdx.filter((idx): idx is number => idx !== null));
  for (let k = 0; k < m; k++) {
    if (alignedIdx[k] !== null) continue;
    const prevBound = k === 0 ? -1 : (alignedIdx[k - 1] ?? -1);
    let nextBound = n;
    for (let r = k + 1; r < m; r++) {
      if (alignedIdx[r] !== null) {
        nextBound = alignedIdx[r]!;
        break;
      }
    }
    const candidate = prevBound + 1;
    if (candidate < nextBound && !usedSpoken.has(candidate)) {
      alignedIdx[k] = candidate;
      usedSpoken.add(candidate);
    }
  }

  return alignedIdx.map((idx) => (idx !== null ? spokenClean[idx] : null));
}

function detectWordRule(cleanWord: string): AccentRuleSpec | null {
  for (const rule of AMERICAN_RULE_PATTERNS) {
    if (rule.regex.test(cleanWord)) return rule;
  }
  return null;
}

export function evaluateAmericanAttempt(params: {
  targetPhrase: string;
  transcript: string;
  alternatives: string[];
  confidence: number;
  dynamics: AudioDynamics;
}): AccentEvaluationResult {
  const { targetPhrase, transcript, alternatives, confidence, dynamics } = params;
  const targetTokens = tokenizeText(targetPhrase);
  const targetClean = targetTokens.map(cleanToken).filter(Boolean);

  // Pick the alternative that best matches the target while preserving primary transcript display
  const primaryTokens = tokenizeText(transcript).map(cleanToken).filter(Boolean);
  const alignedPrimary = alignWords(targetClean, primaryTokens);

  const altTokenSets = alternatives.map((a) =>
    tokenizeText(a).map(cleanToken).filter(Boolean)
  );

  const detectedPitfalls = new Set<string>();
  const wordBreakdown: WordAnalysis[] = [];

  let matchedSum = 0;

  targetTokens.forEach((rawToken, idx) => {
    const clean = cleanToken(rawToken);
    if (!clean) return;

    const heardPrimary = alignedPrimary[idx] ?? null;
    let bestSim = heardPrimary ? levenshteinSimilarity(clean, heardPrimary) : 0;
    let bestHeard = heardPrimary;

    // Check if an alternate hypothesis matched cleanly (signals close-but-ambiguous pronunciation)
    let matchedInAlt = false;
    for (let aIdx = 1; aIdx < altTokenSets.length; aIdx++) {
      if (altTokenSets[aIdx].includes(clean)) {
        matchedInAlt = true;
        break;
      }
    }

    let status: WordMatchStatus = 'missed';
    if (bestSim >= 90) {
      status = 'matched';
    } else if (bestSim >= 65 || matchedInAlt) {
      status = 'close';
      if (matchedInAlt && bestSim < 75) {
        bestSim = 75;
      }
    }

    const rule = detectWordRule(clean);
    let coachingTip = rule?.tip ?? null;

    if (bestHeard && bestHeard !== clean) {
      for (const pit of PITFALL_SUBSTITUTIONS) {
        if (pit.expected.test(clean) && pit.heard.test(bestHeard)) {
          coachingTip = pit.message;
          detectedPitfalls.add(`${rawToken}: ${pit.message}`);
          break;
        }
      }
    }

    if (status !== 'matched' && rule && !detectedPitfalls.size) {
      // Surface relevant accent tip on missed/close words
      coachingTip = rule.tip;
    }

    matchedSum += bestSim;
    wordBreakdown.push({
      targetWord: rawToken,
      cleanWord: clean,
      heardWord: bestHeard,
      status,
      similarity: bestSim,
      accentFeature: rule?.feature ?? null,
      coachingTip
    });
  });

  const wordCount = Math.max(1, wordBreakdown.length);
  const wordAccuracyScore = Math.round(matchedSum / wordCount);

  // Recognizer confidence from en-US acoustic model (fallback sensibly if browser reports 0)
  const phoneticConfidenceScore =
    confidence > 0
      ? Math.round(Math.min(100, confidence * 100))
      : Math.round(wordAccuracyScore * 0.92);

  // Speaking pace & stress dynamics
  const spokenCount = Math.max(1, primaryTokens.length);
  const mins = Math.max(0.02, dynamics.durationSec / 60);
  const wordsPerMinute =
    wordCount <= 2 ? 0 : Math.round(spokenCount / mins);

  const paceScore =
    wordsPerMinute === 0
      ? 85
      : wordsPerMinute >= 105 && wordsPerMinute <= 175
        ? 95
        : wordsPerMinute >= 80 && wordsPerMinute <= 200
          ? 75
          : 55;

  const rhythmScore = Math.round(dynamics.dynamicRangeScore * 0.6 + paceScore * 0.4);

  const overallScore = Math.round(
    wordAccuracyScore * 0.55 +
      phoneticConfidenceScore * 0.25 +
      rhythmScore * 0.20
  );

  let verdictLabel = 'Needs Accent Adjustment';
  let verdictSummary =
    'Several words were misheard or unclear to the US English recognizer. Click any amber/red word below, hear it at 0.75x, and retry.';

  if (overallScore >= 85 && wordAccuracyScore >= 88) {
    verdictLabel = 'Strong American Clarity';
    verdictSummary =
      'The en-US speech recognizer understood your words cleanly with natural stress contrast. Play back your recording to verify Flap T, R, and vowel tone.';
  } else if (overallScore >= 68) {
    verdictLabel = 'Good — Polish Highlighted Sounds';
    verdictSummary =
      'Most of your phrase was understood by the US model. Focus on the amber/red words below to tighten American vowel clarity and consonant endings.';
  }

  return {
    transcript,
    alternatives,
    overallScore,
    wordAccuracyScore,
    phoneticConfidenceScore,
    rhythmScore,
    wordsPerMinute,
    verdictLabel,
    verdictSummary,
    wordBreakdown,
    detectedPitfalls: Array.from(detectedPitfalls)
  };
}
