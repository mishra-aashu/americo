import { VocabItem } from '../types';
import { lookupDictionaryWord } from './dictionaryApi';

const DATAMUSE_ENDPOINT = 'https://api.datamuse.com/words';
const DAILY_WOTD_CACHE_KEY = 'americo_live_wotd_v1';

interface DatamuseWord {
  word: string;
  score?: number;
  tags?: string[];
}

export interface LiveSentenceDrill {
  word: string;
  ipa: string;
  audioUrl: string | null;
  sentence: string;
  accentRule: string;
}

const TOPIC_SEED_QUERIES: Record<string, string[]> = {
  everyday: ['everyday routine', 'casual conversation', 'helpful habit', 'weekend plans'],
  work: ['teamwork leadership', 'meeting deadline', 'project strategy', 'collaborate'],
  confidence: ['confident articulate', 'persuasive clear', 'resilient mindset', 'courageous'],
  tech: ['software design', 'build innovate', 'analyze problem', 'automate']
};

function parseFrequency(tags?: string[]): number {
  if (!tags) return 0;
  const fTag = tags.find((t) => t.startsWith('f:'));
  if (!fTag) return 0;
  const val = Number(fTag.slice(2));
  return Number.isFinite(val) ? val : 0;
}

function parsePos(tags?: string[]): string {
  if (!tags) return 'word';
  if (tags.includes('v')) return 'verb';
  if (tags.includes('adj')) return 'adjective';
  if (tags.includes('n')) return 'noun';
  if (tags.includes('adv')) return 'adverb';
  return 'word';
}

export function detectAccentRuleLabel(wordOrSentence: string): string {
  if (/[aeiouy]tt?[aeiouy]/i.test(wordOrSentence)) return 'Flap T [ɾ] & Rhythm';
  if (/th/i.test(wordOrSentence)) return 'Clean TH (/θ, ð/)';
  if (/r/i.test(wordOrSentence)) return 'Rhotic American R (/ɹ/)';
  if (/[vw]/i.test(wordOrSentence)) return 'V vs W Contrast';
  return 'Natural Stress & Schwa (/ə/)';
}

async function queryDatamuseCandidates(topicQuery: string, limit = 30): Promise<DatamuseWord[]> {
  const url = `${DATAMUSE_ENDPOINT}?ml=${encodeURIComponent(topicQuery)}&md=fp&max=${limit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Word discovery API returned ${res.status}`);
  }
  const data = (await res.json()) as DatamuseWord[];
  return data.filter((item) => {
    const w = item.word;
    if (!/^[a-z]{4,14}$/i.test(w)) return false;
    const freq = parseFrequency(item.tags);
    return freq >= 1.5 && freq <= 180;
  });
}

function isSameStem(candidate: string, alreadyPicked: Set<string>): boolean {
  const w = candidate.toLowerCase();
  for (const existing of alreadyPicked) {
    if (w === existing) return true;
    if (w.startsWith(existing) && /^(ed|ing|s|es|d|ly)$/.test(w.slice(existing.length))) {
      return true;
    }
    if (existing.startsWith(w) && /^(ed|ing|s|es|d|ly)$/.test(existing.slice(w.length))) {
      return true;
    }
  }
  return false;
}

export async function fetchDynamicVocabPack(params: {
  topicKeyOrCustom: string;
  excludeWords: string[];
  count?: number;
}): Promise<VocabItem[]> {
  const { topicKeyOrCustom, excludeWords, count = 5 } = params;
  const excludeSet = new Set(excludeWords.map((w) => w.toLowerCase()));

  const seedList = TOPIC_SEED_QUERIES[topicKeyOrCustom];
  const query = seedList
    ? seedList[Math.floor(Math.random() * seedList.length)]
    : topicKeyOrCustom.trim() || 'fluent conversation';

  const candidates = await queryDatamuseCandidates(query, 40);
  const shuffled = [...candidates].sort(() => Math.random() - 0.5);

  const collected: VocabItem[] = [];
  for (const cand of shuffled) {
    if (collected.length >= count) break;
    if (isSameStem(cand.word, excludeSet)) continue;

    try {
      const dict = await lookupDictionaryWord(cand.word);
      const firstMeaning = dict.entry.meanings[0];
      const defWithExample =
        dict.entry.meanings
          .flatMap((m) => m.definitions)
          .find((d) => Boolean(d.example)) ?? firstMeaning?.definitions[0];

      if (!defWithExample) continue;
      if (isSameStem(dict.entry.word, excludeSet)) continue;

      excludeSet.add(dict.entry.word.toLowerCase());
      collected.push({
        id: `live-${dict.entry.word.toLowerCase()}-${Date.now()}-${collected.length}`,
        word: dict.entry.word,
        ipa: dict.bestIpa || dict.entry.phonetic || '/—/',
        partOfSpeech: firstMeaning?.partOfSpeech || parsePos(cand.tags),
        meaning: defWithExample.definition,
        americanUsageNote: `${detectAccentRuleLabel(dict.entry.word)} • ${
          dict.usAudioUrl ? 'Native US MP3 included' : 'en-US synthesis voice'
        }`,
        example:
          defWithExample.example ||
          `Try saying "${dict.entry.word}" in an American accent today.`,
        synonyms: (firstMeaning?.synonyms ?? []).slice(0, 3),
        category: 'Custom Saved',
        dayNumber: 1
      });
    } catch {
      // Skip candidates missing in dictionaryapi.dev
    }
  }

  if (collected.length === 0) {
    throw new Error('Could not find fresh words with definitions for that topic. Try another topic!');
  }

  return collected;
}

export async function fetchDynamicSentenceDrills(params: {
  topicOrSoundQuery: string;
  count?: number;
}): Promise<LiveSentenceDrill[]> {
  const { topicOrSoundQuery, count = 5 } = params;
  const candidates = await queryDatamuseCandidates(topicOrSoundQuery, 40);
  const shuffled = [...candidates].sort(() => Math.random() - 0.5);

  const drills: LiveSentenceDrill[] = [];
  const usedStems = new Set<string>();
  for (const cand of shuffled) {
    if (drills.length >= count) break;
    if (isSameStem(cand.word, usedStems)) continue;
    try {
      const dict = await lookupDictionaryWord(cand.word);
      if (isSameStem(dict.entry.word, usedStems)) continue;
      const exampleDef = dict.entry.meanings
        .flatMap((m) => m.definitions)
        .find((d) => d.example && d.example.split(' ').length >= 5 && d.example.length <= 120);

      if (!exampleDef?.example) continue;

      usedStems.add(dict.entry.word.toLowerCase());

      drills.push({
        word: dict.entry.word,
        ipa: dict.bestIpa || dict.entry.phonetic || '',
        audioUrl: dict.usAudioUrl || dict.anyAudioUrl,
        sentence: exampleDef.example,
        accentRule: detectAccentRuleLabel(exampleDef.example)
      });
    } catch {
      // Skip entries without example sentences
    }
  }

  if (drills.length === 0) {
    throw new Error('No live example sentences found for that query right now. Try another topic!');
  }

  return drills;
}

export async function fetchLiveWordOfTheDay(forceNew = false): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  if (!forceNew) {
    try {
      const raw = localStorage.getItem(DAILY_WOTD_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { date: string; word: string };
        if (parsed.date === today && parsed.word) {
          return parsed.word;
        }
      }
    } catch {
      // Ignore cache read error
    }
  }

  const allSeeds = Object.values(TOPIC_SEED_QUERIES).flat();
  const seed = forceNew
    ? allSeeds[Math.floor(Math.random() * allSeeds.length)]
    : allSeeds[new Date().getDate() % allSeeds.length];

  const candidates = await queryDatamuseCandidates(seed, 25);
  const picked =
    candidates[Math.floor(Math.random() * Math.max(1, candidates.length))]?.word ||
    'articulate';

  try {
    localStorage.setItem(
      DAILY_WOTD_CACHE_KEY,
      JSON.stringify({ date: today, word: picked })
    );
  } catch {
    // Ignore cache write error
  }

  return picked;
}
