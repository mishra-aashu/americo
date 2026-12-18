import { useState } from 'react';
import { Volume2, Loader2 } from 'lucide-react';
import { speakAmerican } from '../services/speechService';

interface AudioButtonProps {
  text: string;
  audioUrl?: string | null;
  rate?: number;
  label?: string;
  variant?: 'default' | 'primary' | 'subtle';
  size?: 'sm' | 'md';
}

export function AudioButton({
  text,
  audioUrl,
  rate = 1,
  label,
  variant = 'default',
  size = 'sm'
}: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) return;
    setPlaying(true);
    try {
      await speakAmerican(text, {
        rate,
        audioUrl,
        onEnd: () => setPlaying(false),
        onError: () => setPlaying(false)
      });
    } catch {
      setPlaying(false);
    }
  };

  const cls = [
    'btn',
    size === 'sm' ? 'btn-sm' : '',
    variant === 'primary' ? 'btn-primary' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={cls}
      title={audioUrl ? 'Play American pronunciation (Dictionary audio)' : 'Play American pronunciation (en-US)'}
    >
      {playing ? <Loader2 size={14} className="spin" /> : <Volume2 size={14} />}
      <span>{label ?? (rate < 1 ? `${rate}x Slow` : 'Listen US')}</span>
    </button>
  );
}
