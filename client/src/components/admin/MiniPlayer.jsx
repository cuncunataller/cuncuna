import { useEffect, useRef, useState } from 'react';
import { PauseIcon, PlayIcon } from '../ui/Icons';
import { claimAudio, releaseAudio } from '../../lib/audioBus';
import { formatDuration } from '../../lib/utils';

/** Compact brand player to preview audios in the admin (one at a time). */
export default function MiniPlayer({ src, label = 'audio' }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = ref.current;
    return () => {
      audio?.pause();
      releaseAudio(audio);
    };
  }, []);

  const toggle = () => {
    const audio = ref.current;
    if (audio.paused) {
      claimAudio(audio);
      audio.play().catch(() => {});
    } else audio.pause();
  };

  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-3">
      <audio
        ref={ref}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={`${playing ? 'Pausar' : 'Escuchar'} ${label}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cuncuna-pink hover:bg-cuncuna-pink-deep"
      >
        {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="ml-0.5 h-4 w-4" />}
      </button>
      <input
        type="range"
        min={0}
        max={duration || 0}
        step="0.1"
        value={Math.min(time, duration || 0)}
        onChange={(e) => {
          ref.current.currentTime = Number(e.target.value);
          setTime(Number(e.target.value));
        }}
        aria-label={`Progreso de ${label}`}
        className="range-cuncuna min-w-0 flex-1"
        style={{ '--progress': `${pct}%` }}
      />
      <span className="w-20 shrink-0 text-right text-xs tabular-nums text-cuncuna-gray-soft">
        {formatDuration(time)} / {formatDuration(duration)}
      </span>
    </div>
  );
}
