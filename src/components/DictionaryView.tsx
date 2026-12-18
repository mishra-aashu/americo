import { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Loader2,
  Mic,
  Search,
  Volume2,
  AlertTriangle,
  Database
} from 'lucide-react';
import { DictionaryLookupResult, lookupDictionaryWord } from '../services/dictionaryApi';
import { VocabItem } from '../types';
import { AudioButton } from './AudioButton';

interface DictionaryViewProps {
  initialWord?: string;
  searchHistory: string[];
  savedWords: string[];
  onRecordSearch: (word: string) => void;
  onAddToVocab: (item: Omit<VocabItem, 'id' | 'dayNumber'>) => void;
  onPracticePhrase: (phrase: string) => void;
}

const TRICKY_AMERICAN_WORDS = [
  'water',
  'schedule',
  'comfortable',
  'subtle',
  'literally',
  'entrepreneur',
  'squirrel',
  'ask',
  'colonel',
  'resilient'
];

export function DictionaryView({
  initialWord,
  searchHistory,
  savedWords,
  onRecordSearch,
  onAddToVocab,
  onPracticePhrase
}: DictionaryViewProps) {
  const [query, setQuery] = useState(initialWord || 'comfortable');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<DictionaryLookupResult | null>(null);

  const runSearch = async (targetWord: string) => {
    const trimmed = targetWord.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setLoading(true);
    setError('');
    try {
      const res = await lookupDictionaryWord(trimmed);
      setResult(res);
      onRecordSearch(res.entry.word);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Dictionary lookup failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(initialWord || 'comfortable');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialWord]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const entry = result?.entry;
  const isAlreadySaved = entry
    ? savedWords.includes(entry.word.toLowerCase())
    : false;

  const handleSaveWord = () => {
    if (!entry || isAlreadySaved) return;
    const firstMeaning = entry.meanings[0];
    const firstDef = firstMeaning?.definitions[0];
    onAddToVocab({
      word: entry.word,
      ipa: result?.bestIpa || entry.phonetic || '/—/',
      partOfSpeech: firstMeaning?.partOfSpeech || 'word',
      meaning: firstDef?.definition || 'Saved from Dictionary API',
      americanUsageNote: result?.usAudioUrl
        ? 'Includes native US audio from Dictionary API. Practice at 0.75x and 1.0x speed.'
        : 'Added from Dictionary lookup. Focus on primary stress and schwa reductions.',
      example:
        firstDef?.example ||
        `Try using "${entry.word}" naturally in a sentence today.`,
      synonyms: (firstMeaning?.synonyms ?? []).slice(0, 3),
      category: 'Custom Saved'
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Search Card */}
      <div className="card">
        <div style={{ marginBottom: '0.75rem' }}>
          <span className="badge badge-blue">Powered by Free Dictionary API (dictionaryapi.dev)</span>
          <h1 style={{ fontSize: '1.35rem', marginTop: '0.35rem' }}>
            American Phonetics &amp; Dictionary Explorer
          </h1>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: 'var(--text-soft)' }}>
            Look up any English word for live IPA transcription, native US audio MP3s, examples, synonyms, and 1-click saving to your Daily Vocab deck.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={17}
              color="var(--text-soft)"
              style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any English word (e.g. comfortable, entrepreneur, schedule)..."
              style={{
                width: '100%',
                padding: '0.68rem 0.9rem 0.68rem 2.45rem',
                borderRadius: '11px',
                border: '1px solid var(--border-strong)',
                fontSize: '0.96rem',
                outline: 'none'
              }}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
            Look Up
          </button>
        </form>

        {/* Quick Pills */}
        <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-soft)' }}>
              Tricky American Words:
            </span>
            {TRICKY_AMERICAN_WORDS.map((w) => (
              <button
                key={w}
                type="button"
                className="btn btn-sm"
                onClick={() => runSearch(w)}
              >
                {w}
              </button>
            ))}
          </div>

          {searchHistory.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-soft)' }}>
                Recent:
              </span>
              {searchHistory.slice(0, 8).map((w) => (
                <button
                  key={w}
                  type="button"
                  className="btn btn-sm"
                  style={{ background: 'var(--surface-subtle)' }}
                  onClick={() => runSearch(w)}
                >
                  {w}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          className="card"
          style={{
            borderColor: 'var(--accent-red-border)',
            background: 'var(--accent-red-soft)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.7rem',
            color: 'var(--accent-red-text)'
          }}
        >
          <AlertTriangle size={20} />
          <div>
            <strong>Lookup failed:</strong> {error}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--text-muted)' }}>
          <Loader2 size={18} className="spin" /> Fetching live IPA, audio streams, and definitions...
        </div>
      )}

      {/* Dictionary Result */}
      {entry && !loading && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {/* Word Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h2 className="word-display" style={{ fontSize: '2.35rem', textTransform: 'lowercase' }}>{entry.word}</h2>
                {result.bestIpa && <span className="ipa" style={{ fontSize: '1.02rem' }}>{result.bestIpa}</span>}
                {result.usAudioUrl ? (
                  <span className="badge badge-green">Native US Audio Available</span>
                ) : (
                  <span className="badge badge-amber">en-US Voice Synthesis</span>
                )}
                {result.fromCache && (
                  <span className="badge badge-slate">
                    <Database size={12} /> Cached
                  </span>
                )}
              </div>

              {/* Phonetics variants returned by API */}
              {entry.phonetics.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.65rem' }}>
                  {entry.phonetics.slice(0, 4).map((p, idx) => {
                    const isUs = p.audio && /[-_/]us\./i.test(p.audio);
                    const isUk = p.audio && /[-_/]uk\./i.test(p.audio);
                    const regionLabel = isUs ? 'US Audio' : isUk ? 'UK Audio (Compare)' : 'Audio Clip';
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          background: 'var(--surface-subtle)',
                          padding: '0.28rem 0.55rem',
                          borderRadius: '8px',
                          fontSize: '0.8rem'
                        }}
                      >
                        {p.text && <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{p.text}</span>}
                        {p.audio && <AudioButton text={entry.word} audioUrl={p.audio} label={regionLabel} />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <AudioButton
                text={entry.word}
                audioUrl={result.usAudioUrl || result.anyAudioUrl}
                label="Play US 1.0x"
                variant="primary"
                size="md"
              />
              <AudioButton
                text={entry.word}
                audioUrl={result.usAudioUrl || result.anyAudioUrl}
                rate={0.75}
                label="0.75x Slow"
                size="md"
              />
              <button
                type="button"
                className="btn"
                onClick={() => onPracticePhrase(entry.word)}
              >
                <Mic size={15} /> Practice Saying It
              </button>
              <button
                type="button"
                className={`btn ${isAlreadySaved ? 'btn-success' : ''}`}
                disabled={isAlreadySaved}
                onClick={handleSaveWord}
              >
                {isAlreadySaved ? <Check size={15} /> : <BookmarkPlus size={15} />}
                {isAlreadySaved ? 'Saved in Daily Vocab' : '+ Add to Daily Vocab'}
              </button>
            </div>
          </div>

          {/* Meanings by Part of Speech */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {entry.meanings.map((meaning, mIdx) => (
              <div
                key={mIdx}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  padding: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
                  <span className="badge badge-blue" style={{ fontSize: '0.8rem' }}>
                    {meaning.partOfSpeech}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>
                    {meaning.definitions.length} definition{meaning.definitions.length > 1 ? 's' : ''}
                  </span>
                </div>

                <ol style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {meaning.definitions.slice(0, 5).map((def, dIdx) => (
                    <li key={dIdx} style={{ fontSize: '0.94rem' }}>
                      <div>{def.definition}</div>
                      {def.example && (
                        <div
                          style={{
                            marginTop: '0.35rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: 'var(--surface-subtle)',
                            padding: '0.35rem 0.65rem',
                            borderRadius: '8px',
                            fontSize: '0.85rem',
                            color: 'var(--text-muted)'
                          }}
                        >
                          <span>&ldquo;{def.example}&rdquo;</span>
                          <AudioButton text={def.example} label="Hear" />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>

                {meaning.synonyms.length > 0 && (
                  <div style={{ marginTop: '0.85rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-soft)' }}>
                      Synonyms (click to explore):
                    </span>
                    {meaning.synonyms.slice(0, 8).map((syn) => (
                      <button
                        key={syn}
                        type="button"
                        className="btn btn-sm"
                        onClick={() => runSearch(syn)}
                      >
                        <Volume2 size={12} /> {syn}
                      </button>
                    ))}
                  </div>
                )}

                {meaning.antonyms.length > 0 && (
                  <div style={{ marginTop: '0.55rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-soft)' }}>
                      Antonyms:
                    </span>
                    {meaning.antonyms.slice(0, 6).map((ant) => (
                      <button
                        key={ant}
                        type="button"
                        className="btn btn-sm"
                        onClick={() => runSearch(ant)}
                      >
                        {ant}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
