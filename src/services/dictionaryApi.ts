import { DictionaryEntry, DictionaryMeaning, DictionaryPhonetic } from '../types';

const DICT_ENDPOINT = 'https://api.dictionaryapi.dev/api/v2/entries/en';
const CACHE_KEY = 'americo_dict_cache_v1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface RawDictionaryResponse {
  word: string;
  phonetic?: string;
  phonetics?: Array<{
    text?: string;
    audio?: string;
    sourceUrl?: string;
  }>;
  meanings?: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
      synonyms?: string[];
      antonyms?: string[];
    }>;
    synonyms?: string[];
    antonyms?: string[];
  }>;
  sourceUrls?: string[];
}

export interface DictionaryLookupResult {
  entry: DictionaryEntry;
  fromCache: boolean;
  usAudioUrl: string | null;
  anyAudioUrl: string | null;
  bestIpa: string;
}

function readCache(): Record<string, DictionaryEntry> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, DictionaryEntry>;
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, DictionaryEntry>): void {
  try {
    const entries = Object.entries(cache)
      .sort((a, b) => b[1].fetchedAt - a[1].fetchedAt)
      .slice(0, 80);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore quota errors
  }
}

export function normalizeAudioUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url;
}

export function pickUsAudio(phonetics: DictionaryPhonetic[]): {
  usAudioUrl: string | null;
  anyAudioUrl: string | null;
  bestIpa: string;
} {
  const validPhonetics = phonetics.map((p) => ({
    ...p,
    audio: normalizeAudioUrl(p.audio)
  }));

  const usCandidate = validPhonetics.find(
    (p) => p.audio && /[-_/]us\.(mp3|ogg|wav)/i.test(p.audio)
  );
  const anyCandidate = validPhonetics.find((p) => Boolean(p.audio));

  const ipaCandidate =
    (usCandidate?.text && usCandidate.text.trim()) ||
    validPhonetics.find((p) => p.text && p.text.trim())?.text ||
    '';

  return {
    usAudioUrl: usCandidate?.audio || null,
    anyAudioUrl: usCandidate?.audio || anyCandidate?.audio || null,
    bestIpa: ipaCandidate
  };
}

function mergeRawEntries(rawList: RawDictionaryResponse[]): DictionaryEntry {
  const first = rawList[0];
  const seenPhonetics = new Set<string>();
  const phonetics: DictionaryPhonetic[] = [];
  const meaningsMap = new Map<string, DictionaryMeaning>();
  const sourceUrls = new Set<string>();

  for (const item of rawList) {
    for (const p of item.phonetics ?? []) {
      const audio = normalizeAudioUrl(p.audio);
      const text = p.text?.trim() || '';
      const key = `${text}|${audio}`;
      if ((text || audio) && !seenPhonetics.has(key)) {
        seenPhonetics.add(key);
        phonetics.push({
          text: text || undefined,
          audio: audio || undefined,
          sourceUrl: p.sourceUrl
        });
      }
    }

    for (const m of item.meanings ?? []) {
      const existing = meaningsMap.get(m.partOfSpeech);
      const cleanDefs = (m.definitions ?? []).map((d) => ({
        definition: d.definition,
        example: d.example,
        synonyms: d.synonyms ?? [],
        antonyms: d.antonyms ?? []
      }));

      if (!existing) {
        meaningsMap.set(m.partOfSpeech, {
          partOfSpeech: m.partOfSpeech,
          definitions: cleanDefs,
          synonyms: [...new Set(m.synonyms ?? [])],
          antonyms: [...new Set(m.antonyms ?? [])]
        });
      } else {
        existing.definitions.push(...cleanDefs);
        existing.synonyms = [...new Set([...existing.synonyms, ...(m.synonyms ?? [])])];
        existing.antonyms = [...new Set([...existing.antonyms, ...(m.antonyms ?? [])])];
      }
    }

    for (const u of item.sourceUrls ?? []) {
      sourceUrls.add(u);
    }
  }

  return {
    word: first.word,
    phonetic: first.phonetic || phonetics.find((p) => p.text)?.text,
    phonetics,
    meanings: Array.from(meaningsMap.values()),
    sourceUrls: Array.from(sourceUrls),
    fetchedAt: Date.now()
  };
}

export async function lookupDictionaryWord(rawWord: string): Promise<DictionaryLookupResult> {
  const cleaned = rawWord.trim().toLowerCase();
  if (!cleaned) {
    throw new Error('Please type an English word to look up.');
  }

  const cache = readCache();
  const cached = cache[cleaned];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    const audioInfo = pickUsAudio(cached.phonetics);
    return {
      entry: cached,
      fromCache: true,
      ...audioInfo
    };
  }

  let response: Response;
  try {
    response = await fetch(`${DICT_ENDPOINT}/${encodeURIComponent(cleaned)}`);
  } catch {
    if (cached) {
      const audioInfo = pickUsAudio(cached.phonetics);
      return { entry: cached, fromCache: true, ...audioInfo };
    }
    throw new Error('Network unavailable. Check your internet connection and try again.');
  }

  if (response.status === 404) {
    throw new Error(`"${rawWord.trim()}" was not found in the dictionary. Try a base word (e.g., "run" instead of "running").`);
  }

  if (!response.ok) {
    throw new Error(`Dictionary API returned status ${response.status}. Please try again shortly.`);
  }

  const payload = (await response.json()) as RawDictionaryResponse[];
  if (!Array.isArray(payload) || payload.length === 0) {
    throw new Error(`No dictionary entries returned for "${rawWord.trim()}".`);
  }

  const entry = mergeRawEntries(payload);
  cache[cleaned] = entry;
  writeCache(cache);

  const audioInfo = pickUsAudio(entry.phonetics);
  return {
    entry,
    fromCache: false,
    ...audioInfo
  };
}
