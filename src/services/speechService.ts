// American English Audio & Speech Engine
// Prioritizes native Dictionary API MP3s (US accent) and falls back cleanly to en-US Web Speech Synthesis.

let activeAudioElement: HTMLAudioElement | null = null;

export interface SpeakOptions {
  rate?: number;
  audioUrl?: string | null;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export function stopSpeaking(): void {
  if (activeAudioElement) {
    activeAudioElement.pause();
    activeAudioElement.currentTime = 0;
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function pickBestAmericanVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredNames = [
    'Google US English',
    'Samantha',
    'Ava',
    'Allison',
    'Alex',
    'Microsoft Aria',
    'Microsoft Guy',
    'Microsoft Jenny',
    'Microsoft David',
    'Microsoft Zira'
  ];

  for (const name of preferredNames) {
    const match = voices.find(
      (v) => v.lang.toLowerCase().startsWith('en-us') && v.name.includes(name)
    );
    if (match) return match;
  }

  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

export async function speakAmerican(text: string, options: SpeakOptions = {}): Promise<'audio' | 'tts'> {
  const { rate = 1, audioUrl, onStart, onEnd, onError } = options;
  stopSpeaking();

  // If a real Dictionary API US MP3 is available and user wants normal or slow playback
  if (audioUrl) {
    try {
      const audio = new Audio(audioUrl);
      audio.playbackRate = rate;
      activeAudioElement = audio;
      onStart?.();
      await new Promise<void>((resolve, reject) => {
        audio.onended = () => {
          activeAudioElement = null;
          onEnd?.();
          resolve();
        };
        audio.onerror = () => {
          activeAudioElement = null;
          reject(new Error('Audio stream failed'));
        };
        audio.play().catch(reject);
      });
      return 'audio';
    } catch {
      // Fall back transparently to Web Speech en-US TTS
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    const msg = 'Speech playback is not supported in this browser.';
    onError?.(msg);
    onEnd?.();
    throw new Error(msg);
  }

  return new Promise<'tts'>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1;

    const voice = pickBestAmericanVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => {
      onEnd?.();
      resolve('tts');
    };
    utterance.onerror = () => {
      onEnd?.();
      resolve('tts');
    };

    window.speechSynthesis.speak(utterance);
  });
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export interface SpeechCheckResult {
  transcript: string;
  confidence: number;
  similarity: number;
}

export function computeWordSimilarity(expected: string, spoken: string): number {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const a = clean(expected);
  const b = clean(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  const wordsA = a.split(' ');
  const wordsB = b.split(' ');

  if (wordsA.length === 1 && wordsB.length === 1) {
    // Levenshtein similarity for single words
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
    const dist = dp[m][n];
    return Math.max(0, Math.round((1 - dist / Math.max(m, n)) * 100));
  }

  // Word overlap score for phrases
  const setB = new Set(wordsB);
  let matched = 0;
  for (const w of wordsA) {
    if (setB.has(w)) matched++;
  }
  return Math.round((matched / wordsA.length) * 100);
}
