import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Ear,
  Mic,
  Sparkles,
  Volume2,
  AlertCircle,
  BookMarked
} from 'lucide-react';
import { ACCENT_CURRICULUM } from '../data/accentCurriculum';
import { lookupDictionaryWord } from '../services/dictionaryApi';
import { speakAmerican } from '../services/speechService';
import { AccentLesson, MinimalPair } from '../types';
import { AudioButton } from './AudioButton';

interface AccentLabViewProps {
  selectedUnitId: string;
  onSelectUnit: (id: string) => void;
  completedLessons: string[];
  onToggleComplete: (unitId: string) => void;
  onPracticePhrase: (phrase: string) => void;
  onLookupWord: (word: string) => void;
}

export function AccentLabView({
  selectedUnitId,
  onSelectUnit,
  completedLessons,
  onToggleComplete,
  onPracticePhrase,
  onLookupWord
}: AccentLabViewProps) {
  const unit: AccentLesson =
    ACCENT_CURRICULUM.find((u) => u.id === selectedUnitId) ?? ACCENT_CURRICULUM[0];

  // Cache native US audio URLs fetched from Dictionary API for single-word examples
  const [wordAudioMap, setWordAudioMap] = useState<Record<string, string | null>>({});

  // Ear Training Quiz state for Minimal Pairs
  const [quizPair, setQuizPair] = useState<MinimalPair | null>(null);
  const [quizTargetSide, setQuizTargetSide] = useState<'A' | 'B'>('A');
  const [quizGuess, setQuizGuess] = useState<'A' | 'B' | null>(null);

  useEffect(() => {
    setQuizPair(unit.minimalPairs[0] ?? null);
    setQuizGuess(null);

    let active = true;
    const singleWords = unit.examples
      .map((ex) => ex.word.trim())
      .filter((w) => !w.includes(' '));

    Promise.all(
      singleWords.map(async (word) => {
        try {
          const res = await lookupDictionaryWord(word);
          return [word, res.usAudioUrl || res.anyAudioUrl] as const;
        } catch {
          return [word, null] as const;
        }
      })
    ).then((pairs) => {
      if (!active) return;
      const next: Record<string, string | null> = {};
      for (const [w, url] of pairs) {
        next[w] = url;
      }
      setWordAudioMap(next);
    });

    return () => {
      active = false;
    };
  }, [unit]);

  const startMysterySound = async (pair: MinimalPair) => {
    const pick: 'A' | 'B' = Math.random() < 0.5 ? 'A' : 'B';
    setQuizPair(pair);
    setQuizTargetSide(pick);
    setQuizGuess(null);
    const spokenText = (pick === 'A' ? pair.wordA : pair.wordB).replace(/\s*\(.*?\)/g, '').split('/')[0].trim();
    await speakAmerican(spokenText, { rate: 0.95 });
  };

  const replayMysterySound = async () => {
    if (!quizPair) return;
    const spokenText = (quizTargetSide === 'A' ? quizPair.wordA : quizPair.wordB)
      .replace(/\s*\(.*?\)/g, '')
      .split('/')[0]
      .trim();
    await speakAmerican(spokenText, { rate: 0.95 });
  };

  const isCompleted = completedLessons.includes(unit.id);

  return (
    <div className="accent-layout">
      {/* Left Unit Sidebar */}
      <aside className="card" style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
        <div style={{ padding: '0.25rem 0.35rem' }}>
          <h2 style={{ fontSize: '1rem' }}>American Accent Path</h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-soft)' }}>
            Start from Unit 1 and build muscle memory step-by-step.
          </p>
        </div>

        {ACCENT_CURRICULUM.map((lesson) => {
          const done = completedLessons.includes(lesson.id);
          const active = lesson.id === unit.id;
          return (
            <button
              key={lesson.id}
              type="button"
              className={`unit-item ${active ? 'active' : ''}`}
              onClick={() => onSelectUnit(lesson.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <span className="badge badge-slate">Unit {lesson.unitNumber} &bull; {lesson.level}</span>
                {done && <CheckCircle2 size={16} color="var(--success)" />}
              </div>
              <strong style={{ fontSize: '0.9rem', color: 'var(--text)' }}>{lesson.title}</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>
                {lesson.keySymbols.join('  ')}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Main Unit Content */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        {/* Header Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                <span className="badge badge-blue">Unit {unit.unitNumber} of {ACCENT_CURRICULUM.length}</span>
                <span className="badge badge-slate">{unit.level} &bull; {unit.durationMin} min</span>
                {unit.keySymbols.map((sym) => (
                  <span key={sym} className="ipa">{sym}</span>
                ))}
              </div>
              <h1 style={{ fontSize: '1.45rem' }}>{unit.title}</h1>
              <p style={{ margin: '0.35rem 0 0', color: 'var(--text-muted)', fontSize: '0.94rem' }}>
                {unit.subtitle}
              </p>
            </div>

            <button
              type="button"
              className={`btn ${isCompleted ? 'btn-success' : 'btn-primary'}`}
              onClick={() => onToggleComplete(unit.id)}
            >
              <CheckCircle2 size={16} />
              {isCompleted ? 'Unit Completed' : 'Mark Complete (+50 XP)'}
            </button>
          </div>

          <div
            style={{
              marginTop: '1rem',
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary-border)',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              fontSize: '0.9rem'
            }}
          >
            <strong style={{ color: 'var(--primary)' }}>Why this matters: </strong>
            {unit.whyItMatters}
          </div>
        </div>

        {/* Mouth Mechanics & Indian Speaker Tip */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Mouth Mechanics (How to physically make the sound)</h2>
          <div className="grid-3">
            <div style={{ background: 'var(--surface-subtle)', padding: '0.85rem', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Tongue Position
              </div>
              <p style={{ margin: 0, fontSize: '0.87rem' }}>{unit.mouthMechanics.tongue}</p>
            </div>
            <div style={{ background: 'var(--surface-subtle)', padding: '0.85rem', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Lips &amp; Jaw
              </div>
              <p style={{ margin: 0, fontSize: '0.87rem' }}>{unit.mouthMechanics.lipsAndJaw}</p>
            </div>
            <div style={{ background: 'var(--surface-subtle)', padding: '0.85rem', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.3rem' }}>
                Airflow &amp; Voice
              </div>
              <p style={{ margin: 0, fontSize: '0.87rem' }}>{unit.mouthMechanics.airflow}</p>
            </div>
          </div>

          <div
            style={{
              marginTop: '0.9rem',
              background: 'var(--warning-soft)',
              border: '1px solid var(--warning-border)',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              display: 'flex',
              gap: '0.6rem',
              alignItems: 'flex-start'
            }}
          >
            <AlertCircle size={18} color="var(--warning-text)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '0.88rem' }}>
              <strong style={{ color: 'var(--warning-text)' }}>Watch-out Tip: </strong>
              {unit.mouthMechanics.indianSpeakerTip}
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.45rem' }}>Core Rules</h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.89rem', color: 'var(--text-muted)' }}>
              {unit.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Word Breakdown */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem' }}>Listen &amp; Break Down Key Words</h2>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                Compare 1.0x natural speed vs 0.75x slow breakdown, then shadow the sentence.
              </p>
            </div>
          </div>

          <div className="grid-2">
            {unit.examples.map((ex) => {
              const apiAudio = wordAudioMap[ex.word];
              const isSingleWord = !ex.word.includes(' ');
              return (
                <div
                  key={ex.word}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '14px',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div>
                      <strong className="word-display" style={{ fontSize: '1.28rem' }}>{ex.word}</strong>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                        <span className="ipa">{ex.ipa}</span>
                        <span className="badge badge-amber">{ex.naturalRespelling}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      <AudioButton text={ex.word} audioUrl={apiAudio} label="1.0x" variant="primary" />
                      <AudioButton text={ex.word} audioUrl={apiAudio} rate={0.75} label="0.75x" />
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{ex.tip}</p>

                  <div
                    style={{
                      background: 'var(--surface-subtle)',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '10px',
                      fontSize: '0.84rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <span>&ldquo;{ex.sentence}&rdquo;</span>
                    <AudioButton text={ex.sentence} label="Hear" />
                  </div>

                  <div style={{ display: 'flex', gap: '0.45rem', marginTop: 'auto', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => onPracticePhrase(ex.word)}
                    >
                      <Mic size={13} /> Test Word Accent
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onPracticePhrase(ex.sentence)}
                    >
                      <Mic size={13} /> Test Sentence
                    </button>
                    {isSingleWord && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onLookupWord(ex.word)}
                      >
                        <BookMarked size={13} /> Dictionary
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Minimal Pairs + Ear Training */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem' }}>Minimal Pairs &amp; Ear Training</h2>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                Train your ear to hear subtle American contrasts, then test yourself below.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {unit.minimalPairs.map((pair, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '0.85rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.85rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <AudioButton
                    text={pair.wordA.replace(/\s*\(.*?\)/g, '').split('/')[0]}
                    label={`${pair.wordA} (${pair.ipaA})`}
                  />
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-soft)' }}>VS</span>
                  <AudioButton
                    text={pair.wordB.replace(/\s*\(.*?\)/g, '').split('/')[0]}
                    label={`${pair.wordB} (${pair.ipaB})`}
                  />
                </div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', flex: '1 1 240px' }}>
                  {pair.contrastNote}
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => startMysterySound(pair)}
                >
                  <Ear size={14} /> Quiz Me
                </button>
              </div>
            ))}
          </div>

          {quizPair && (
            <div
              style={{
                marginTop: '1rem',
                background: 'var(--surface-subtle)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '0.95rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
                <div>
                  <span className="badge badge-blue">Ear Test</span>
                  <strong style={{ marginLeft: '0.5rem', fontSize: '0.92rem' }}>
                    Which one did the American speaker say?
                  </strong>
                </div>
                <button type="button" className="btn btn-sm btn-primary" onClick={replayMysterySound}>
                  <Volume2 size={14} /> Play Mystery Word
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                {(['A', 'B'] as const).map((side) => {
                  const label = side === 'A' ? quizPair.wordA : quizPair.wordB;
                  const picked = quizGuess === side;
                  const correct = quizTargetSide === side;
                  let extraStyle: React.CSSProperties = {};
                  if (quizGuess) {
                    if (correct) {
                      extraStyle = { background: 'var(--success-soft)', borderColor: 'var(--success)', color: 'var(--success-text)' };
                    } else if (picked) {
                      extraStyle = { background: 'var(--accent-red-soft)', borderColor: 'var(--accent-red)', color: 'var(--accent-red-text)' };
                    }
                  }
                  return (
                    <button
                      key={side}
                      type="button"
                      className="btn"
                      style={extraStyle}
                      onClick={() => setQuizGuess(side)}
                    >
                      {label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => startMysterySound(quizPair)}
                >
                  New Random Round
                </button>
              </div>

              {quizGuess && (
                <p style={{ margin: '0.55rem 0 0', fontSize: '0.84rem', fontWeight: 600, color: quizGuess === quizTargetSide ? 'var(--success)' : 'var(--accent-red)' }}>
                  {quizGuess === quizTargetSide
                    ? 'Spot on! Your ear caught the contrast.'
                    : `Not quite—that was "${quizTargetSide === 'A' ? quizPair.wordA : quizPair.wordB}". Replay and notice: ${quizPair.contrastNote}`}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Shadowing Drills */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Shadowing Drills (Speak Along)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {unit.shadowingDrills.map((drill, i) => (
              <div
                key={i}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '0.95rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1rem' }}>&ldquo;{drill.phrase}&rdquo;</strong>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <AudioButton text={drill.phrase} label="1.0x" variant="primary" />
                    <AudioButton text={drill.phrase} rate={0.75} label="0.75x" />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onPracticePhrase(drill.phrase)}
                    >
                      <Sparkles size={13} /> Open in Voice Studio
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--primary)', fontFamily: 'IBM Plex Mono, monospace' }}>
                  Connected flow: {drill.connectedGuide}
                </div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                  Focus: {drill.focus}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
