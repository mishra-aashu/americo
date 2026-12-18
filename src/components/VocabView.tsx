import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  CloudDownload,
  Eye,
  Filter,
  HelpCircle,
  Loader2,
  Mic,
  RotateCcw,
  Search,
  Sparkles,
  Trash2
} from 'lucide-react';
import { lookupDictionaryWord } from '../services/dictionaryApi';
import { fetchDynamicVocabPack } from '../services/dynamicContentService';
import { ReviewGrade } from '../services/storageService';
import { VocabItem, VocabProgress } from '../types';
import { AudioButton } from './AudioButton';

interface VocabViewProps {
  vocabList: VocabItem[];
  progress: Record<string, VocabProgress>;
  onReviewCard: (vocabId: string, grade: ReviewGrade) => void;
  onAddVocabBatch: (items: VocabItem[]) => void;
  onDeleteCustomWord: (vocabId: string) => void;
  onLookupWord: (word: string) => void;
  onPracticePhrase: (phrase: string) => void;
}

type VocabMode = 'flashcards' | 'quiz' | 'list';

export function VocabView({
  vocabList,
  progress,
  onReviewCard,
  onAddVocabBatch,
  onDeleteCustomWord,
  onLookupWord,
  onPracticePhrase
}: VocabViewProps) {
  const [mode, setMode] = useState<VocabMode>('flashcards');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [dayFilter, setDayFilter] = useState<string>('due');
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [liveAudioUrl, setLiveAudioUrl] = useState<string | null>(null);
  const [liveIpa, setLiveIpa] = useState<string>('');

  // Live API word generator state
  const [liveTopic, setLiveTopic] = useState('everyday');
  const [customTopic, setCustomTopic] = useState('');
  const [fetchingPack, setFetchingPack] = useState(false);
  const [fetchMsg, setFetchMsg] = useState('');

  const handleFetchFreshWords = async () => {
    setFetchingPack(true);
    setFetchMsg('');
    try {
      const topic = customTopic.trim() || liveTopic;
      const items = await fetchDynamicVocabPack({
        topicKeyOrCustom: topic,
        excludeWords: vocabList.map((v) => v.word),
        count: 5
      });
      onAddVocabBatch(items);
      setCategoryFilter('Custom Saved');
      setDayFilter('due');
      setCardIndex(0);
      setRevealed(false);
      setFetchMsg(`Loaded ${items.length} fresh words from live APIs (${items.map((i) => i.word).join(', ')}).`);
    } catch (err) {
      setFetchMsg(err instanceof Error ? err.message : 'Failed to fetch live words.');
    } finally {
      setFetchingPack(false);
    }
  };

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const filteredList = useMemo(() => {
    const now = Date.now();
    return vocabList.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      if (dayFilter === 'due') {
        const p = progress[item.id];
        return !p || p.nextReviewAt <= now;
      }
      if (dayFilter === 'mastered') {
        return progress[item.id]?.status === 'mastered';
      }
      if (dayFilter.startsWith('day-')) {
        const d = Number(dayFilter.replace('day-', ''));
        return item.dayNumber === d;
      }
      return true;
    });
  }, [vocabList, progress, categoryFilter, dayFilter]);

  const activeDeck = filteredList.length > 0 ? filteredList : vocabList;
  const safeIndex = cardIndex % Math.max(1, activeDeck.length);
  const currentCard = activeDeck[safeIndex];

  // Fetch live Dictionary API audio/IPA for the active single-word card
  useEffect(() => {
    if (!currentCard) return;
    setLiveAudioUrl(null);
    setLiveIpa('');
    if (currentCard.word.includes(' ')) return;

    let active = true;
    lookupDictionaryWord(currentCard.word)
      .then((res) => {
        if (!active) return;
        setLiveAudioUrl(res.usAudioUrl || res.anyAudioUrl);
        if (res.bestIpa) setLiveIpa(res.bestIpa);
      })
      .catch(() => {
        // Fallback to curated IPA + en-US TTS
      });
    return () => {
      active = false;
    };
  }, [currentCard]);

  const handleGrade = (grade: ReviewGrade) => {
    if (!currentCard) return;
    onReviewCard(currentCard.id, grade);
    setRevealed(false);
    setCardIndex((prev) => (prev + 1 >= activeDeck.length ? 0 : prev + 1));
  };

  // Quiz question builder
  const quizTarget = vocabList[quizIndex % vocabList.length];
  const quizOptions = useMemo(() => {
    if (!quizTarget) return [];
    const distractors = vocabList
      .filter((v) => v.id !== quizTarget.id)
      .sort((a, b) => a.word.localeCompare(b.word))
      .slice(0, 3);
    const all = [quizTarget, ...distractors];
    // Deterministic shuffle per quizIndex
    return all.sort((a, b) => ((a.id.charCodeAt(0) + quizIndex) % 7) - ((b.id.charCodeAt(0) + quizIndex) % 7));
  }, [vocabList, quizTarget, quizIndex]);

  const handleQuizPick = (id: string) => {
    if (quizChoice) return;
    setQuizChoice(id);
    const isCorrect = id === quizTarget.id;
    setQuizScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
    onReviewCard(quizTarget.id, isCorrect ? 'good' : 'again');
  };

  const masteredCount = vocabList.filter((v) => progress[v.id]?.status === 'mastered').length;
  const dueCount = vocabList.filter((v) => {
    const p = progress[v.id];
    return !p || p.nextReviewAt <= Date.now();
  }).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* Top Toolbar */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.35rem' }}>Daily American Vocabulary &amp; SRS</h1>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-soft)' }}>
            {dueCount} due for review &bull; {masteredCount} mastered out of {vocabList.length} words
          </p>
        </div>

        <div className="nav-pills">
          <button
            type="button"
            className={`nav-pill ${mode === 'flashcards' ? 'active' : ''}`}
            onClick={() => setMode('flashcards')}
          >
            <Sparkles size={15} /> Flashcards
          </button>
          <button
            type="button"
            className={`nav-pill ${mode === 'quiz' ? 'active' : ''}`}
            onClick={() => setMode('quiz')}
          >
            <HelpCircle size={15} /> Active Quiz
          </button>
          <button
            type="button"
            className={`nav-pill ${mode === 'list' ? 'active' : ''}`}
            onClick={() => setMode('list')}
          >
            <BookOpen size={15} /> Word Bank ({vocabList.length})
          </button>
        </div>
      </div>

      {/* Live API Fresh Word Pack Generator */}
      <div className="card" style={{ padding: '0.95rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', background: 'var(--live-banner-bg)', borderColor: 'var(--primary-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: '0.94rem', color: 'var(--primary)' }}>
              Fetch Fresh Daily Words (Live Datamuse + Dictionary API)
            </strong>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Pull unlimited new American vocabulary with real IPA, native US MP3s, and example sentences—never run out of hardcoded words.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              aria-label="Live vocab topic"
              value={liveTopic}
              onChange={(e) => setLiveTopic(e.target.value)}
              style={{
                padding: '0.42rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                background: 'var(--surface)',
                fontSize: '0.84rem'
              }}
            >
              <option value="everyday">Everyday Conversation</option>
              <option value="work">Work &amp; Leadership</option>
              <option value="confidence">Confidence &amp; Clarity</option>
              <option value="tech">Tech &amp; Problem Solving</option>
            </select>

            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Custom topic (travel, finance...)"
              style={{
                padding: '0.42rem 0.7rem',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                fontSize: '0.84rem',
                minWidth: '235px'
              }}
            />

            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={fetchingPack}
              onClick={handleFetchFreshWords}
            >
              {fetchingPack ? <Loader2 size={14} className="spin" /> : <CloudDownload size={14} />}
              {fetchingPack ? 'Fetching 5 Words...' : 'Load 5 Fresh Words'}
            </button>
          </div>
        </div>

        {fetchMsg && (
          <div style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--success)' }}>
            {fetchMsg}
          </div>
        )}
      </div>

      {/* Filters (shown for Flashcards and List) */}
      {mode !== 'quiz' && (
        <div className="card" style={{ padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <Filter size={15} /> Filter Deck:
          </span>

          <select
            aria-label="Filter by schedule or day"
            value={dayFilter}
            onChange={(e) => {
              setDayFilter(e.target.value);
              setCardIndex(0);
              setRevealed(false);
            }}
            style={{
              padding: '0.4rem 0.65rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--surface)'
            }}
          >
            <option value="due">Due Today ({dueCount})</option>
            <option value="all">All Words ({vocabList.length})</option>
            <option value="mastered">Mastered ({masteredCount})</option>
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <option key={d} value={`day-${d}`}>
                Day {d} Curriculum
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCardIndex(0);
              setRevealed(false);
            }}
            style={{
              padding: '0.4rem 0.65rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--surface)'
            }}
          >
            <option value="All">All Categories</option>
            <option value="Daily Essentials">Daily Essentials</option>
            <option value="Work & Tech">Work &amp; Tech</option>
            <option value="Natural Phrasals">Natural Phrasals</option>
            <option value="Nuance & Tone">Nuance &amp; Tone</option>
            <option value="Custom Saved">Custom Saved</option>
          </select>

          {filteredList.length === 0 && dayFilter === 'due' && (
            <span className="badge badge-green">
              <CheckCircle2 size={13} /> All due cards cleared! Showing full deck below.
            </span>
          )}
        </div>
      )}

      {/* FLASHCARD MODE */}
      {mode === 'flashcards' && currentCard && (
        <div style={{ maxWidth: '760px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', color: 'var(--text-soft)' }}>
            <span>
              Card {safeIndex + 1} of {activeDeck.length} &bull; Day {currentCard.dayNumber}
            </span>
            <span className="badge badge-slate">
              Status: {progress[currentCard.id]?.status ?? 'new'}
            </span>
          </div>

          <div className="flashcard">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.8rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <span className="badge badge-blue">{currentCard.category}</span>
                    <span className="badge badge-slate">{currentCard.partOfSpeech}</span>
                  </div>
                  <h2 className="word-display" style={{ fontSize: '2.5rem', lineHeight: 1.1 }}>{currentCard.word}</h2>
                  <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="ipa">{liveIpa || currentCard.ipa}</span>
                    {liveAudioUrl && <span className="badge badge-green">Dictionary US MP3</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <AudioButton
                    text={currentCard.word}
                    audioUrl={liveAudioUrl}
                    label="Listen US"
                    variant="primary"
                    size="md"
                  />
                  <AudioButton
                    text={currentCard.word}
                    audioUrl={liveAudioUrl}
                    rate={0.75}
                    label="0.75x"
                    size="md"
                  />
                </div>
              </div>

              {revealed ? (
                <div style={{ marginTop: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-soft)' }}>
                      Meaning
                    </div>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '1.05rem', fontWeight: 600 }}>
                      {currentCard.meaning}
                    </p>
                  </div>

                  <div style={{ background: 'var(--warning-soft)', border: '1px solid var(--warning-border)', padding: '0.7rem 0.9rem', borderRadius: '10px', fontSize: '0.88rem' }}>
                    <strong style={{ color: 'var(--warning-text)' }}>American Accent &amp; Usage Note: </strong>
                    {currentCard.americanUsageNote}
                  </div>

                  <div style={{ background: 'var(--surface-subtle)', padding: '0.75rem 0.9rem', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '0.92rem' }}>&ldquo;{currentCard.example}&rdquo;</span>
                    <AudioButton text={currentCard.example} label="Hear" />
                  </div>

                  {currentCard.synonyms.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-soft)', fontWeight: 600 }}>Synonyms:</span>
                      {currentCard.synonyms.map((syn) => (
                        <button
                          key={syn}
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onLookupWord(syn)}
                        >
                          {syn}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  style={{
                    marginTop: '1.75rem',
                    padding: '1.25rem',
                    borderRadius: '14px',
                    border: '1px dashed var(--border-strong)',
                    textAlign: 'center',
                    color: 'var(--text-soft)'
                  }}
                >
                  Say <strong>{currentCard.word}</strong> aloud in an American accent first, then reveal the meaning &amp; example.
                </div>
              )}
            </div>

            <div style={{ marginTop: '1.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onPracticePhrase(currentCard.example)}
                >
                  <Mic size={14} /> Shadow Sentence
                </button>
                {!currentCard.word.includes(' ') && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onLookupWord(currentCard.word)}
                  >
                    <Search size={14} /> Dictionary
                  </button>
                )}
              </div>

              {!revealed ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setRevealed(true)}
                >
                  <Eye size={16} /> Reveal Meaning
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-danger" onClick={() => handleGrade('again')}>
                    <RotateCcw size={14} /> Practice Again
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => handleGrade('good')}>
                    Got It (+10 XP)
                  </button>
                  <button type="button" className="btn btn-success" onClick={() => handleGrade('easy')}>
                    Easy (+15 XP)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QUIZ MODE */}
      {mode === 'quiz' && quizTarget && (
        <div className="card" style={{ maxWidth: '720px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span className="badge badge-blue">Active Listening &amp; Meaning Quiz</span>
              <h2 style={{ fontSize: '1.25rem', marginTop: '0.35rem' }}>
                Choose the best meaning for: <span style={{ color: 'var(--primary)' }}>{quizTarget.word}</span>
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge badge-green">Score: {quizScore.correct} / {quizScore.total}</span>
              <AudioButton text={quizTarget.word} label="Listen US" variant="primary" />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="ipa">{quizTarget.ipa}</span>
            <span className="badge badge-slate">{quizTarget.partOfSpeech}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {quizOptions.map((opt) => {
              const isPicked = quizChoice === opt.id;
              const isCorrect = opt.id === quizTarget.id;
              let style: React.CSSProperties = { justifyContent: 'flex-start', textAlign: 'left', padding: '0.85rem 1rem' };
              if (quizChoice) {
                if (isCorrect) {
                  style = { ...style, background: 'var(--success-soft)', borderColor: 'var(--success)', color: 'var(--success-text)' };
                } else if (isPicked) {
                  style = { ...style, background: 'var(--accent-red-soft)', borderColor: 'var(--accent-red)', color: 'var(--accent-red-text)' };
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  className="btn"
                  style={style}
                  onClick={() => handleQuizPick(opt.id)}
                >
                  {opt.meaning}
                </button>
              );
            })}
          </div>

          {quizChoice && (
            <div style={{ background: 'var(--surface-subtle)', padding: '0.85rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '0.88rem' }}>
                <strong>Example: </strong>&ldquo;{quizTarget.example}&rdquo;
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setQuizChoice(null);
                  setQuizIndex((prev) => prev + 1);
                }}
              >
                Next Question
              </button>
            </div>
          )}
        </div>
      )}

      {/* LIST MODE */}
      {mode === 'list' && (
        <div className="grid-2">
          {filteredList.map((item) => {
            const st = progress[item.id]?.status ?? 'new';
            return (
              <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.1rem' }}>{item.word}</strong>
                      <span className="ipa">{item.ipa}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.25rem' }}>
                      <span className="badge badge-slate">{item.category}</span>
                      <span className={`badge ${st === 'mastered' ? 'badge-green' : st === 'learning' ? 'badge-amber' : 'badge-blue'}`}>
                        {st}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <AudioButton text={item.word} label="US" />
                    {item.category === 'Custom Saved' && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        title="Remove custom word"
                        onClick={() => onDeleteCustomWord(item.id)}
                      >
                        <Trash2 size={14} color="var(--accent-red)" />
                      </button>
                    )}
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: '0.88rem' }}>{item.meaning}</p>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  &ldquo;{item.example}&rdquo;
                </p>

                <div style={{ display: 'flex', gap: '0.4rem', marginTop: 'auto', paddingTop: '0.25rem' }}>
                  <button type="button" className="btn btn-sm" onClick={() => onPracticePhrase(item.example)}>
                    <Mic size={13} /> Shadow
                  </button>
                  {!item.word.includes(' ') && (
                    <button type="button" className="btn btn-sm" onClick={() => onLookupWord(item.word)}>
                      <Search size={13} /> Lookup
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
