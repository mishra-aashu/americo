import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookMarked,
  CheckCircle2,
  CloudDownload,
  Info,
  Loader2,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  XCircle
} from 'lucide-react';
import { ACCENT_CURRICULUM } from '../data/accentCurriculum';
import {
  AudioDynamics,
  AccentEvaluationResult,
  evaluateAmericanAttempt,
  WordAnalysis
} from '../services/accentAnalyzer';
import { lookupDictionaryWord } from '../services/dictionaryApi';
import {
  fetchDynamicSentenceDrills,
  LiveSentenceDrill
} from '../services/dynamicContentService';
import { isSpeechRecognitionSupported } from '../services/speechService';
import { AudioButton } from './AudioButton';

interface PracticeViewProps {
  initialPhrase?: string;
  onCompleteDrill: (score?: number) => void;
  onLookupWord?: (word: string) => void;
}

interface DrillItem {
  category: string;
  unitTitle: string;
  phrase: string;
  connectedGuide: string;
  focus: string;
}

const PRESET_DRILLS: DrillItem[] = ACCENT_CURRICULUM.flatMap((u) =>
  u.shadowingDrills.map((d) => ({
    category: `Unit ${u.unitNumber}`,
    unitTitle: `Unit ${u.unitNumber}: ${u.title}`,
    phrase: d.phrase,
    connectedGuide: d.connectedGuide,
    focus: d.focus
  }))
);

const SINGLE_WORD_TRAPS = [
  'water',
  'comfortable',
  'schedule',
  'think',
  'weather',
  'very',
  'website',
  'better',
  'mountain',
  'subtle',
  'work',
  'literally'
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function PracticeView({
  initialPhrase,
  onCompleteDrill,
  onLookupWord
}: PracticeViewProps) {
  const [targetPhrase, setTargetPhrase] = useState(
    initialPhrase || PRESET_DRILLS[0].phrase
  );
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [modelAudioUrl, setModelAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [evaluation, setEvaluation] = useState<AccentEvaluationResult | null>(null);
  const [selectedWord, setSelectedWord] = useState<WordAnalysis | null>(null);
  const [unitFilter, setUnitFilter] = useState<string>('All');
  const [liveDrills, setLiveDrills] = useState<LiveSentenceDrill[]>([]);
  const [liveTopicInput, setLiveTopicInput] = useState('everyday conversation');
  const [loadingLiveDrills, setLoadingLiveDrills] = useState(false);
  const [liveDrillError, setLiveDrillError] = useState('');
  const [speechSupported] = useState(() => isSpeechRecognitionSupported());

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  // Refs to collect live speech & audio dynamics during the session
  const startTimeRef = useRef<number>(0);
  const rmsSamplesRef = useRef<number[]>([]);
  const finalTranscriptRef = useRef<string>('');
  const finalAltsRef = useRef<string[]>([]);
  const finalConfidenceRef = useRef<number>(0);
  const hasScoredRef = useRef<boolean>(false);

  useEffect(() => {
    if (initialPhrase) {
      setTargetPhrase(initialPhrase);
      setEvaluation(null);
      setSelectedWord(null);
      setInterimTranscript('');
    }
  }, [initialPhrase]);

  // If targetPhrase is a single word, prefetch native US Dictionary MP3
  useEffect(() => {
    const clean = targetPhrase.trim();
    setModelAudioUrl(null);
    if (!clean || clean.includes(' ')) return;

    let active = true;
    lookupDictionaryWord(clean)
      .then((res) => {
        if (active) setModelAudioUrl(res.usAudioUrl || res.anyAudioUrl);
      })
      .catch(() => {
        // Fallback to en-US TTS
      });

    return () => {
      active = false;
    };
  }, [targetPhrase]);

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
    };
  }, [recordedUrl]);

  const computeAudioDynamics = (): AudioDynamics => {
    const samples = rmsSamplesRef.current;
    const durationSec = Math.max(0.5, (Date.now() - startTimeRef.current) / 1000);
    if (samples.length === 0) {
      return { durationSec, peakCount: 0, dynamicRangeScore: 70, avgRms: 0 };
    }
    const activeSamples = samples.filter((s) => s > 0.015);
    const avgRms =
      samples.reduce((sum, v) => sum + v, 0) / Math.max(1, samples.length);
    const maxRms = Math.max(...samples);
    const sorted = [...activeSamples].sort((a, b) => a - b);
    const p25 = sorted[Math.floor(sorted.length * 0.25)] ?? avgRms;
    const p85 = sorted[Math.floor(sorted.length * 0.85)] ?? maxRms;
    const contrastRatio = p25 > 0 ? p85 / p25 : 1.5;

    // Natural English stress contrast has clear peaks over unstressed valleys
    const dynamicRangeScore =
      activeSamples.length < 4
        ? 55
        : Math.min(98, Math.max(55, Math.round(55 + (contrastRatio - 1) * 18)));

    return {
      durationSec,
      peakCount: activeSamples.length,
      dynamicRangeScore,
      avgRms
    };
  };

  const finalizeEvaluation = () => {
    if (hasScoredRef.current) return;
    const combinedTranscript = (
      finalTranscriptRef.current || interimTranscript
    ).trim();

    if (!combinedTranscript) return;
    hasScoredRef.current = true;

    const alts =
      finalAltsRef.current.length > 0
        ? finalAltsRef.current
        : [combinedTranscript];

    const result = evaluateAmericanAttempt({
      targetPhrase,
      transcript: combinedTranscript,
      alternatives: alts,
      confidence: finalConfidenceRef.current,
      dynamics: computeAudioDynamics()
    });

    setEvaluation(result);
    const firstIssue = result.wordBreakdown.find((w) => w.status !== 'matched');
    setSelectedWord(firstIssue ?? result.wordBreakdown[0] ?? null);
    onCompleteDrill(result.overallScore);
  };

  const drawWaveform = (analyser: AnalyserNode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      analyser.getByteTimeDomainData(dataArray);

      // Compute RMS sample for stress/dynamics tracking
      let sumSquares = 0;
      for (let i = 0; i < bufferLength; i++) {
        const norm = (dataArray[i] - 128) / 128;
        sumSquares += norm * norm;
      }
      const rms = Math.sqrt(sumSquares / bufferLength);
      rmsSamplesRef.current.push(rms);

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = isDark ? '#1e293b' : '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = rms > 0.04 ? (isDark ? '#60a5fa' : '#1d4ed8') : '#94a3b8';
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      rafRef.current = requestAnimationFrame(render);
    };

    render();
  };

  const stopRecording = () => {
    setRecording(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    try {
      mediaRecorderRef.current?.stop();
    } catch {
      // Ignore
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;

    // Give SpeechRecognition a tiny grace window to emit final result before scoring
    setTimeout(() => {
      finalizeEvaluation();
    }, 350);
  };

  const startRecording = async () => {
    setMicError('');
    setEvaluation(null);
    setSelectedWord(null);
    setInterimTranscript('');
    finalTranscriptRef.current = '';
    finalAltsRef.current = [];
    finalConfidenceRef.current = 0;
    rmsSamplesRef.current = [];
    hasScoredRef.current = false;
    startTimeRef.current = Date.now();

    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError(
        'Microphone access is unavailable here (requires localhost or HTTPS).'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Setup Web Audio live waveform + dynamics sampler
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        audioCtxRef.current = audioCtx;
        drawWaveform(analyser);
      }

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);

      // Live en-US SpeechRecognition
      if (speechSupported) {
        const w = window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        };
        const RecognitionCtor =
          w.SpeechRecognition || w.webkitSpeechRecognition;
        if (RecognitionCtor) {
          const rec = new RecognitionCtor();
          rec.lang = 'en-US';
          rec.continuous = true;
          rec.interimResults = true;
          rec.maxAlternatives = 5;

          rec.onresult = (ev) => {
            let finalText = '';
            let interimText = '';
            const altList: string[] = [];
            let bestConf = 0;

            for (let i = 0; i < ev.results.length; i++) {
              const res = ev.results[i];
              const topAlt = res[0];
              if (res.isFinal) {
                finalText += `${topAlt.transcript} `;
                if (topAlt.confidence > bestConf) {
                  bestConf = topAlt.confidence;
                }
                for (let k = 0; k < res.length; k++) {
                  altList.push(res[k].transcript);
                }
              } else {
                interimText += `${topAlt.transcript} `;
              }
            }

            if (finalText.trim()) {
              finalTranscriptRef.current = finalText.trim();
              finalAltsRef.current = altList;
              finalConfidenceRef.current = bestConf;
            }
            setInterimTranscript(
              `${finalText}${interimText}`.trim()
            );
          };

          rec.onerror = (ev) => {
            if (ev.error === 'not-allowed') {
              setMicError('Microphone permission was blocked for Speech Recognition.');
            }
          };

          rec.onend = () => {
            if (!recording) {
              finalizeEvaluation();
            }
          };

          recognitionRef.current = rec;
          rec.start();
        }
      }
    } catch (err) {
      setMicError(
        err instanceof Error
          ? `Could not access microphone (${err.message}).`
          : 'Microphone access failed.'
      );
      setRecording(false);
    }
  };

  const playSelfRecording = () => {
    if (!recordedUrl) return;
    const audio = new Audio(recordedUrl);
    audio.play();
  };

  const handleFetchLiveSentences = async () => {
    setLoadingLiveDrills(true);
    setLiveDrillError('');
    try {
      const drills = await fetchDynamicSentenceDrills({
        topicOrSoundQuery: liveTopicInput.trim() || 'everyday conversation',
        count: 5
      });
      setLiveDrills(drills);
      setUnitFilter('LiveAPI');
    } catch (err) {
      setLiveDrillError(
        err instanceof Error ? err.message : 'Failed to load live sentences.'
      );
    } finally {
      setLoadingLiveDrills(false);
    }
  };

  const filteredDrills = useMemo(() => {
    if (unitFilter === 'LiveAPI') {
      return liveDrills.map((d) => ({
        category: 'LiveAPI',
        unitTitle: `Live API • "${d.word}" ${d.ipa}`,
        phrase: d.sentence,
        connectedGuide: d.accentRule,
        focus: `Real example sentence fetched from Dictionary API for "${d.word}"`
      }));
    }
    if (unitFilter === 'All') return PRESET_DRILLS;
    return PRESET_DRILLS.filter((d) => d.category === unitFilter);
  }, [unitFilter, liveDrills]);

  const matchedPreset = PRESET_DRILLS.find((d) => d.phrase === targetPhrase);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Intro Header */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <span className="badge badge-blue">Live US Accent &amp; Word Matcher</span>
            <h1 style={{ fontSize: '1.4rem', marginTop: '0.35rem' }}>
              Speak, Match Every Word &amp; Check Your American Accent
            </h1>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.87rem', color: 'var(--text-soft)' }}>
              Speak into your mic—we align every spoken word against the <code>en-US</code> recognizer, catch common sound mix-ups (TH, Flap T, R, V/W, vowels), and analyze stress dynamics.
            </p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Live Recording & Accent Evaluation */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <label
                htmlFor="target-phrase-input"
                style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-soft)', textTransform: 'uppercase' }}
              >
                Target Phrase or Word (Type anything or pick right)
              </label>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setEvaluation(null);
                  setSelectedWord(null);
                  setInterimTranscript('');
                }}
              >
                <RotateCcw size={12} /> Reset Check
              </button>
            </div>
            <textarea
              id="target-phrase-input"
              rows={2}
              value={targetPhrase}
              onChange={(e) => {
                setTargetPhrase(e.target.value);
                setEvaluation(null);
                setSelectedWord(null);
                setInterimTranscript('');
              }}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '12px',
                border: '1px solid var(--border-strong)',
                fontSize: '1.05rem',
                fontWeight: 600,
                resize: 'vertical'
              }}
            />
          </div>

          {/* Quick 1-word American Accent Traps */}
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-soft)' }}>
              Quick Word Traps:
            </span>
            {SINGLE_WORD_TRAPS.map((w) => (
              <button
                key={w}
                type="button"
                className={`btn btn-sm ${targetPhrase.trim().toLowerCase() === w ? 'btn-primary' : ''}`}
                onClick={() => {
                  setTargetPhrase(w);
                  setEvaluation(null);
                  setSelectedWord(null);
                  setInterimTranscript('');
                }}
              >
                {w}
              </button>
            ))}
          </div>

          {matchedPreset && (
            <div style={{ background: 'var(--surface-subtle)', padding: '0.8rem', borderRadius: '12px', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{matchedPreset.unitTitle}</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', marginTop: '0.25rem' }}>
                Flow: {matchedPreset.connectedGuide}
              </div>
              <div style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Focus: {matchedPreset.focus}
              </div>
            </div>
          )}

          {/* Controls: Listen Model vs Record Voice */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <AudioButton
              text={targetPhrase}
              audioUrl={modelAudioUrl}
              label="Model US 1.0x"
              variant="primary"
              size="md"
            />
            <AudioButton
              text={targetPhrase}
              audioUrl={modelAudioUrl}
              rate={0.75}
              label="0.75x Slow"
              size="md"
            />

            {!recording ? (
              <button type="button" className="btn btn-danger" onClick={startRecording}>
                <Mic size={16} /> Speak &amp; Match Accent
              </button>
            ) : (
              <button type="button" className="btn btn-danger pulse-ring" onClick={stopRecording}>
                <Square size={15} /> Stop &amp; Score
              </button>
            )}

            {recordedUrl && (
              <button type="button" className="btn btn-success" onClick={playSelfRecording}>
                <Play size={15} /> Play My Voice
              </button>
            )}
          </div>

          {/* Live Waveform Canvas */}
          {(recording || recordedUrl) && (
            <div style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', background: 'var(--surface-subtle)' }}>
              <div style={{ padding: '0.4rem 0.75rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-soft)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                  <Activity size={14} color={recording ? 'var(--accent-red)' : 'var(--primary)'} />
                  {recording ? 'Listening live (speak clearly at natural American pace)...' : 'Recording captured'}
                </span>
                {interimTranscript && <span>Live transcript active</span>}
              </div>
              <canvas
                ref={canvasRef}
                width={540}
                height={70}
                style={{ width: '100%', height: '64px', display: 'block' }}
              />
              {recording && interimTranscript && (
                <div style={{ padding: '0.5rem 0.75rem', borderTop: '1px solid var(--border)', fontSize: '0.88rem', color: 'var(--text)' }}>
                  <strong>Hearing: </strong>&ldquo;{interimTranscript}&rdquo;
                </div>
              )}
            </div>
          )}

          {micError && (
            <div style={{ background: 'var(--accent-red-soft)', color: 'var(--accent-red-text)', padding: '0.75rem', borderRadius: '10px', fontSize: '0.86rem', display: 'flex', gap: '0.5rem' }}>
              <AlertCircle size={17} style={{ flexShrink: 0 }} />
              <span>{micError}</span>
            </div>
          )}

          {!speechSupported && (
            <div style={{ background: 'var(--warning-soft)', border: '1px solid var(--warning-border)', padding: '0.75rem 0.9rem', borderRadius: '10px', fontSize: '0.83rem', color: 'var(--warning-text)' }}>
              Live word-by-word US speech matching uses Chrome/Edge&apos;s built-in <code>en-US</code> SpeechRecognition API. Your mic recorder, waveform, and playback comparison still work in this browser!
            </div>
          )}

          {/* EVALUATION RESULTS CARD */}
          {evaluation && (
            <div style={{ border: '1px solid var(--border)', borderRadius: '14px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.9rem', background: 'var(--surface-elevated)' }}>
              {/* Overall Score & Verdict */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                <div>
                  <span
                    className={`badge ${
                      evaluation.overallScore >= 85
                        ? 'badge-green'
                        : evaluation.overallScore >= 68
                          ? 'badge-amber'
                          : 'badge-red'
                    }`}
                  >
                    {evaluation.verdictLabel}
                  </span>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                    {evaluation.verdictSummary}
                  </div>
                </div>
                <div
                  style={{
                    minWidth: '82px',
                    textAlign: 'center',
                    background: 'var(--surface)',
                    border: '2px solid var(--primary)',
                    borderRadius: '12px',
                    padding: '0.45rem 0.7rem'
                  }}
                >
                  <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.1 }}>
                    {evaluation.overallScore}%
                  </div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-soft)', textTransform: 'uppercase' }}>
                    US Match
                  </div>
                </div>
              </div>

              {/* 3 Real Sub-Meters */}
              <div className="grid-3">
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.65rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-soft)', fontWeight: 600 }}>Word Accuracy</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{evaluation.wordAccuracyScore}%</div>
                </div>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.65rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-soft)', fontWeight: 600 }}>US Recognizer Conf.</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{evaluation.phoneticConfidenceScore}%</div>
                </div>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.65rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-soft)', fontWeight: 600 }}>
                    Stress &amp; Pace {evaluation.wordsPerMinute > 0 ? `(${evaluation.wordsPerMinute} wpm)` : ''}
                  </div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{evaluation.rhythmScore}%</div>
                </div>
              </div>

              {/* What US Engine Heard */}
              <div style={{ background: 'var(--surface-subtle)', padding: '0.65rem 0.85rem', borderRadius: '10px', fontSize: '0.88rem' }}>
                <strong>US Recognizer Heard: </strong>
                <span>&ldquo;{evaluation.transcript}&rdquo;</span>
              </div>

              {/* Word-by-Word Interactive Breakdown */}
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-soft)', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                  Word-by-Word Match (Click any word for American mouth tip &amp; audio)
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {evaluation.wordBreakdown.map((w, idx) => {
                    const isSelected = selectedWord?.cleanWord === w.cleanWord && selectedWord?.targetWord === w.targetWord;
                    const bg =
                      w.status === 'matched'
                        ? 'var(--success-soft)'
                        : w.status === 'close'
                          ? 'var(--warning-soft)'
                          : 'var(--accent-red-soft)';
                    const border =
                      w.status === 'matched'
                        ? 'var(--success)'
                        : w.status === 'close'
                          ? 'var(--warning)'
                          : 'var(--accent-red)';
                    const color =
                      w.status === 'matched'
                        ? 'var(--success-text)'
                        : w.status === 'close'
                          ? 'var(--warning-text)'
                          : 'var(--accent-red-text)';

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedWord(w)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.32rem',
                          padding: '0.42rem 0.7rem',
                          borderRadius: '10px',
                          background: bg,
                          border: isSelected ? `2px solid ${border}` : `1px solid ${border}`,
                          color,
                          fontWeight: 700,
                          fontSize: '0.88rem'
                        }}
                      >
                        {w.status === 'matched' ? (
                          <CheckCircle2 size={14} />
                        ) : w.status === 'close' ? (
                          <AlertCircle size={14} />
                        ) : (
                          <XCircle size={14} />
                        )}
                        <span>{w.targetWord}</span>
                        {w.heardWord && w.status !== 'matched' && (
                          <span style={{ fontWeight: 500, fontSize: '0.76rem', opacity: 0.9 }}>
                            (heard &ldquo;{w.heardWord}&rdquo;)
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Word Coaching Box */}
              {selectedWord && (
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.05rem' }}>{selectedWord.targetWord}</strong>
                      <span className="badge badge-slate">{selectedWord.similarity}% match</span>
                      {selectedWord.accentFeature && (
                        <span className="badge badge-blue">{selectedWord.accentFeature}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      <AudioButton text={selectedWord.cleanWord} label="US 1.0x" variant="primary" />
                      <AudioButton text={selectedWord.cleanWord} rate={0.75} label="0.75x" />
                      {onLookupWord && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onLookupWord(selectedWord.cleanWord)}
                        >
                          <BookMarked size={13} /> IPA &amp; Dict
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {selectedWord.heardWord
                      ? `Recognized as "${selectedWord.heardWord}". `
                      : 'Word was missed by the US recognizer. '}
                    {selectedWord.coachingTip ||
                      'Listen at 0.75x and mirror the vowel length and primary stress.'}
                  </div>
                </div>
              )}

              {/* Detected Accent Pitfalls */}
              {evaluation.detectedPitfalls.length > 0 && (
                <div style={{ background: 'var(--warning-soft)', border: '1px solid var(--warning-border)', borderRadius: '10px', padding: '0.75rem 0.9rem', fontSize: '0.84rem' }}>
                  <strong style={{ color: 'var(--warning-text)' }}>Specific Accent Alerts:</strong>
                  <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1.15rem' }}>
                    {evaluation.detectedPitfalls.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Honest Scoring Transparency Note */}
              <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-start', fontSize: '0.77rem', color: 'var(--text-soft)' }}>
                <Info size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Scored locally using your browser&apos;s <code>en-US</code> acoustic speech recognizer + Web Audio stress/pace dynamics. Always play back your recording beside the US model to fine-tune subtle vowel quality.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Curated Accent Challenge Packs */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Sparkles size={17} color="var(--primary)" />
              <h2 style={{ fontSize: '1.08rem' }}>Accent Challenge Drills</h2>
            </div>

            <select
              aria-label="Filter accent drills by unit"
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              style={{
                padding: '0.35rem 0.6rem',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                fontSize: '0.82rem'
              }}
            >
              <option value="All">All 6 Units</option>
              {liveDrills.length > 0 && (
                <option value="LiveAPI">Live API Sentences ({liveDrills.length})</option>
              )}
              {ACCENT_CURRICULUM.map((u) => (
                <option key={u.id} value={`Unit ${u.unitNumber}`}>
                  Unit {u.unitNumber}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={liveTopicInput}
              onChange={(e) => setLiveTopicInput(e.target.value)}
              placeholder="Topic for live sentences (e.g. travel, work)..."
              style={{
                flex: '1 1 180px',
                padding: '0.42rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--border-strong)',
                fontSize: '0.83rem'
              }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={loadingLiveDrills}
              onClick={handleFetchLiveSentences}
            >
              {loadingLiveDrills ? <Loader2 size={14} className="spin" /> : <CloudDownload size={14} />}
              {loadingLiveDrills ? 'Fetching...' : 'Fetch Live Sentences'}
            </button>
          </div>

          {liveDrillError && (
            <div style={{ fontSize: '0.8rem', color: 'var(--accent-red)' }}>
              {liveDrillError}
            </div>
          )}

          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-soft)' }}>
            Pick any sentence below to test your pronunciation word-by-word.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxHeight: '560px', overflowY: 'auto' }}>
            {filteredDrills.map((d, idx) => {
              const active = d.phrase === targetPhrase;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`unit-item ${active ? 'active' : ''}`}
                  onClick={() => {
                    setTargetPhrase(d.phrase);
                    setEvaluation(null);
                    setSelectedWord(null);
                    setInterimTranscript('');
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-slate">{d.unitTitle}</span>
                    <Volume2 size={14} color="var(--primary)" />
                  </div>
                  <strong style={{ fontSize: '0.92rem' }}>&ldquo;{d.phrase}&rdquo;</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {d.connectedGuide}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{d.focus}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
