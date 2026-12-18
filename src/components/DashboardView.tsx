import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Headphones,
  Mic,
  RefreshCw,
  Search,
  Sparkles,
  ArrowRight,
  Target
} from 'lucide-react';
import { ACCENT_CURRICULUM } from '../data/accentCurriculum';
import { lookupDictionaryWord, DictionaryLookupResult } from '../services/dictionaryApi';
import { fetchLiveWordOfTheDay } from '../services/dynamicContentService';
import { TabId, UserStats, VocabItem, VocabProgress } from '../types';
import { AudioButton } from './AudioButton';

interface DashboardViewProps {
  stats: UserStats;
  vocabList: VocabItem[];
  vocabProgress: Record<string, VocabProgress>;
  onNavigate: (tab: TabId) => void;
  onOpenUnit: (unitId: string) => void;
  onLookupWord: (word: string) => void;
  onPracticePhrase: (phrase: string) => void;
  onUpdateDailyGoal: (goal: number) => void;
}

export function DashboardView({
  stats,
  vocabList,
  vocabProgress,
  onNavigate,
  onOpenUnit,
  onLookupWord,
  onPracticePhrase,
  onUpdateDailyGoal
}: DashboardViewProps) {
  const [wotd, setWotd] = useState<DictionaryLookupResult | null>(null);
  const [wotdWord, setWotdWord] = useState<string>('');
  const [wotdLoading, setWotdLoading] = useState(true);
  const [wotdError, setWotdError] = useState('');

  const loadLiveWord = async (forceNew = false) => {
    setWotdLoading(true);
    setWotdError('');
    try {
      const picked = await fetchLiveWordOfTheDay(forceNew);
      setWotdWord(picked);
      const res = await lookupDictionaryWord(picked);
      setWotd(res);
    } catch (err) {
      setWotdError(
        err instanceof Error ? err.message : 'Could not load Word of the Day.'
      );
    } finally {
      setWotdLoading(false);
    }
  };

  useEffect(() => {
    loadLiveWord(false);
  }, []);

  const masteredCount = vocabList.filter(
    (v) => vocabProgress[v.id]?.status === 'mastered'
  ).length;

  const dueCount = vocabList.filter((v) => {
    const p = vocabProgress[v.id];
    return !p || p.nextReviewAt <= Date.now();
  }).length;

  const nextLesson =
    ACCENT_CURRICULUM.find((u) => !stats.completedLessons.includes(u.id)) ??
    ACCENT_CURRICULUM[0];

  const goalPct = Math.min(
    100,
    Math.round((stats.todayWordsReviewed / Math.max(1, stats.dailyGoalWords)) * 100)
  );

  const firstMeaning = wotd?.entry.meanings[0];
  const firstDef = firstMeaning?.definitions[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Hero Banner */}
      <section
        className="card"
        style={{
          background: 'linear-gradient(125deg, #0f172a 0%, #1e3a8a 65%, #be123c 135%)',
          color: '#ffffff',
          border: 'none',
          padding: '1.6rem'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.25rem',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', marginBottom: '0.75rem' }}>
              <Sparkles size={13} /> General American (GenAm) Training Studio
            </div>
            <h1 className="word-display" style={{ fontSize: '1.85rem', lineHeight: 1.18, marginBottom: '0.55rem' }}>
              Build a crisp American accent &amp; daily vocabulary from scratch.
            </h1>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.86)', fontSize: '0.95rem' }}>
              Step-by-step mouth mechanics, native US dictionary audio, spaced-repetition flashcards, and live voice shadowing in one workspace.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.1rem' }}>
              <button
                type="button"
                className="btn"
                style={{ background: '#ffffff', color: '#0f172a', borderColor: '#ffffff' }}
                onClick={() => onOpenUnit(nextLesson.id)}
              >
                <Headphones size={16} />
                {stats.completedLessons.includes(nextLesson.id)
                  ? `Review Unit ${nextLesson.unitNumber}`
                  : `Start Unit ${nextLesson.unitNumber}: ${nextLesson.title}`}
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: 'rgba(255,255,255,0.14)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.28)' }}
                onClick={() => onNavigate('vocab')}
              >
                <BookOpen size={16} /> Practice Daily Vocab ({dueCount} due)
              </button>
            </div>
          </div>

          {/* Daily Goal Box */}
          <div
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '14px',
              padding: '1rem 1.15rem',
              minWidth: '250px',
              flex: '0 0 auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Target size={14} /> Today&apos;s Vocab Goal
              </span>
              <select
                aria-label="Daily word goal"
                value={stats.dailyGoalWords}
                onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
                style={{
                  background: 'rgba(15,23,42,0.55)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.25)',
                  borderRadius: '6px',
                  fontSize: '0.76rem',
                  padding: '0.15rem 0.4rem'
                }}
              >
                <option value={5}>5 / day</option>
                <option value={10}>10 / day</option>
                <option value={15}>15 / day</option>
              </select>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.4rem' }}>
              {stats.todayWordsReviewed} / {stats.dailyGoalWords}{' '}
              <span style={{ fontSize: '0.85rem', fontWeight: 500, opacity: 0.85 }}>words</span>
            </div>
            <div className="progress-track" style={{ background: 'rgba(255,255,255,0.18)', borderColor: 'transparent' }}>
              <div className="progress-fill" style={{ width: `${goalPct}%`, background: '#34d399' }} />
            </div>
            <div style={{ fontSize: '0.76rem', opacity: 0.85, marginTop: '0.45rem' }}>
              {goalPct >= 100
                ? 'Daily goal crushed! Keep going for bonus XP.'
                : `${stats.dailyGoalWords - stats.todayWordsReviewed} more words to hit today's target.`}
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <div className="grid-3">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.83rem', color: 'var(--text-soft)', fontWeight: 600 }}>Accent Roadmap</span>
            <CheckCircle2 size={18} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {stats.completedLessons.length} / {ACCENT_CURRICULUM.length} units
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            From Schwa &amp; Rhotic R to Flap T &amp; Linking
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.83rem', color: 'var(--text-soft)', fontWeight: 600 }}>Vocab Mastery</span>
            <BookOpen size={18} color="var(--success)" />
          </div>
          <div style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {masteredCount} / {vocabList.length} words
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            {dueCount} words ready for review right now
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.83rem', color: 'var(--text-soft)', fontWeight: 600 }}>Speaking Reps</span>
            <Flame size={18} color="var(--warning)" />
          </div>
          <div style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {stats.shadowingCompleted} drills
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            {stats.streak}-day active streak &bull; {stats.xp} XP
          </div>
        </div>
      </div>

      {/* Word of the Day (Live Dictionary API) + Recommended Daily Routine */}
      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div>
              <span className="badge badge-blue">Live API &bull; Word of the Day</span>
              <h2 className="word-display" style={{ fontSize: '1.6rem', marginTop: '0.4rem', textTransform: 'capitalize' }}>
                {wotd?.entry.word || wotdWord || 'Loading...'}
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={wotdLoading}
                onClick={() => loadLiveWord(true)}
                title="Fetch a brand-new live word from Datamuse + Dictionary API"
              >
                <RefreshCw size={13} className={wotdLoading ? 'spin' : ''} /> New Word
              </button>
              {wotd && (
                <>
                  <AudioButton
                    text={wotd.entry.word}
                    audioUrl={wotd.usAudioUrl || wotd.anyAudioUrl}
                    label="US Audio"
                    variant="primary"
                  />
                  <AudioButton
                    text={wotd.entry.word}
                    audioUrl={wotd.usAudioUrl || wotd.anyAudioUrl}
                    rate={0.75}
                    label="0.75x"
                  />
                </>
              )}
            </div>
          </div>

          {wotdLoading && (
            <p style={{ margin: 0, color: 'var(--text-soft)', fontSize: '0.9rem' }}>
              Fetching live American phonetics &amp; audio from dictionaryapi.dev...
            </p>
          )}

          {wotdError && (
            <p style={{ margin: 0, color: 'var(--accent-red)', fontSize: '0.88rem' }}>{wotdError}</p>
          )}

          {wotd && !wotdLoading && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                {wotd.bestIpa && <span className="ipa">{wotd.bestIpa}</span>}
                {firstMeaning && <span className="badge badge-slate">{firstMeaning.partOfSpeech}</span>}
                {wotd.usAudioUrl ? (
                  <span className="badge badge-green">Native US MP3</span>
                ) : (
                  <span className="badge badge-amber">en-US Voice</span>
                )}
              </div>

              {firstDef && (
                <div style={{ background: 'var(--surface-subtle)', padding: '0.85rem', borderRadius: '12px' }}>
                  <p style={{ margin: 0, fontSize: '0.93rem', fontWeight: 500 }}>{firstDef.definition}</p>
                  {firstDef.example && (
                    <p style={{ margin: '0.45rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      &ldquo;{firstDef.example}&rdquo;
                    </p>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onLookupWord(wotd.entry.word)}
                >
                  <Search size={14} /> Full Dictionary Entry
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onPracticePhrase(firstDef?.example || wotd.entry.word)}
                >
                  <Mic size={14} /> Shadow in Voice Studio
                </button>
              </div>
            </>
          )}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <span className="badge badge-amber">15-Minute Daily Routine</span>
            <h2 style={{ fontSize: '1.2rem', marginTop: '0.4rem' }}>How to learn American accent fast</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <button
              type="button"
              className="unit-item"
              onClick={() => onOpenUnit(nextLesson.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.92rem' }}>
                  1. Learn 1 Sound Rule ({nextLesson.durationMin} min)
                </strong>
                <ArrowRight size={15} color="var(--primary)" />
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Unit {nextLesson.unitNumber}: {nextLesson.title}
              </span>
            </button>

            <button
              type="button"
              className="unit-item"
              onClick={() => onNavigate('vocab')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.92rem' }}>
                  2. Review {stats.dailyGoalWords} Daily Vocab Words (5 min)
                </strong>
                <ArrowRight size={15} color="var(--primary)" />
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Listen, repeat aloud, and check IPA before flipping each card.
              </span>
            </button>

            <button
              type="button"
              className="unit-item"
              onClick={() => onNavigate('practice')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.92rem' }}>
                  3. Record &amp; Compare in Voice Studio (4 min)
                </strong>
                <ArrowRight size={15} color="var(--primary)" />
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Hearing your own recording next to native US audio fixes habits 3x faster.
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
