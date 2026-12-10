import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PauseIcon, PlayIcon, PrevIcon, NextIcon } from './Icons';
import { useLogo } from '../../hooks/useMedia';
import { transformUrl } from '../../lib/cloudinary';
import { claimAudio, releaseAudio } from '../../lib/audioBus';
import { formatDuration, cn } from '../../lib/utils';
import { getMember, useTeam } from '../../store/teamStore';

const BAR_COLORS = ['#F7838F', '#F4CE5C', '#8DCBEA', '#FDB0B8', '#F9E4A0', '#C5E5F5'];
const composerNames = (slugs = []) =>
  slugs
    .map((s) => getMember(s)?.name)
    .filter(Boolean)
    .join(' y ');

/** Animated sound waves in the logo colors while playing. */
function SoundWaves({ playing }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex h-10 items-end gap-1.5" aria-hidden="true">
      {BAR_COLORS.concat(BAR_COLORS).map((color, i) => (
        <motion.span
          key={i}
          className="w-1.5 rounded-full"
          style={{ backgroundColor: color }}
          animate={
            playing && !reduce
              ? { height: ['20%', `${40 + ((i * 37) % 60)}%`, '30%', `${60 + ((i * 23) % 40)}%`, '20%'] }
              : { height: '20%' }
          }
          transition={{ duration: 1.2 + (i % 4) * 0.2, repeat: playing ? Infinity : 0, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/**
 * Custom brand playlist player (no native <audio> UI).
 * Only one audio plays at a time across the site (audioBus).
 */
export default function AudioPlayer({ tracks }) {
  useTeam(); // re-render when team names arrive
  const logo = useLogo();
  const audioRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const shouldAutoplay = useRef(false);

  const track = tracks[index];

  // When the track changes, load it and continue playing if we were playing.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    setTime(0);
    setDuration(track.duration || 0);
    audio.load();
    if (shouldAutoplay.current) {
      claimAudio(audio);
      audio.play().catch(() => setPlaying(false));
    }
  }, [track]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      releaseAudio(audio);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      claimAudio(audio);
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  const goTo = (i) => {
    shouldAutoplay.current = true;
    setIndex((i + tracks.length) % tracks.length);
  };

  const seek = (e) => {
    const audio = audioRef.current;
    const value = Number(e.target.value);
    if (audio && Number.isFinite(value)) audio.currentTime = value;
    setTime(value);
  };

  if (!track) return null;
  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div className="card-organic relative z-[2] grid gap-8 overflow-hidden bg-white/80 p-6 shadow-soft backdrop-blur sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <audio
        ref={audioRef}
        src={track.url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
        onEnded={() => (index < tracks.length - 1 ? goTo(index + 1) : setPlaying(false))}
      />

      {/* Cover */}
      <div className="relative mx-auto w-full max-w-xs">
        <AnimatePresence mode="wait">
          <motion.div
            key={track._id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          >
            {track.coverUrl ? (
              <img
                src={transformUrl(track.coverUrl, { width: 640, height: 640 })}
                alt={`Portada de ${track.title}`}
                className="aspect-square w-full rounded-[2rem] object-cover shadow-soft"
              />
            ) : (
              // No cover yet: the Cuncuna logo on a soft card.
              <div className="flex aspect-square w-full items-center justify-center rounded-[2rem] bg-cuncuna-cream shadow-soft">
                <img
                  src={
                    logo && logo.format !== 'svg'
                      ? logo.url.replace('/upload/', '/upload/e_trim/f_auto,q_auto,w_500,c_limit/')
                      : logo?.url || '/images/logo-fallback.png'
                  }
                  alt="Cuncuna – Play & Music"
                  className="w-2/3 object-contain"
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Info + controls */}
      <div className="flex min-w-0 flex-col justify-center">
        <p className="eyebrow mb-2">
          {track.kind === 'story' ? '📖 Cuento musicalizado' : '🎵 Canción'} · {index + 1} de {tracks.length}
        </p>
        <h4 className="text-2xl font-bold sm:text-3xl">{track.title || 'Composición Cuncuna'}</h4>
        {(track.composers?.length > 0 || track.credits) && (
          <p className="mt-1 font-medium text-cuncuna-pink-dark">
            {track.composers?.length > 0 ? `Por ${composerNames(track.composers)}` : ''}
            {track.composers?.length > 0 && track.credits ? ' · ' : ''}
            {track.credits}
          </p>
        )}
        {track.description && <p className="text-body mt-3">{track.description}</p>}

        <div className="mt-6">
          <SoundWaves playing={playing} />
        </div>

        <div className="mt-4">
          <label className="sr-only" htmlFor="audio-progress">
            Progreso de la canción
          </label>
          <input
            id="audio-progress"
            type="range"
            min={0}
            max={duration || 0}
            step="0.1"
            value={Math.min(time, duration || 0)}
            onChange={seek}
            className="range-cuncuna w-full"
            style={{ '--progress': `${pct}%` }}
            aria-valuetext={`${formatDuration(time)} de ${formatDuration(duration)}`}
          />
          <div className="mt-1 flex justify-between text-xs font-medium text-cuncuna-gray-soft">
            <span>{formatDuration(time)}</span>
            <span>{formatDuration(duration)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Canción anterior"
            disabled={tracks.length < 2}
            className="rounded-full p-3 text-cuncuna-gray-dark transition hover:bg-cuncuna-blue-light disabled:opacity-30"
          >
            <PrevIcon />
          </button>
          <motion.button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'Pausar' : 'Reproducir'}
            whileTap={{ scale: 0.92 }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark shadow-bubble transition-colors hover:bg-cuncuna-pink-deep"
          >
            {playing ? <PauseIcon className="h-7 w-7" /> : <PlayIcon className="ml-1 h-7 w-7" />}
          </motion.button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Canción siguiente"
            disabled={tracks.length < 2}
            className="rounded-full p-3 text-cuncuna-gray-dark transition hover:bg-cuncuna-blue-light disabled:opacity-30"
          >
            <NextIcon />
          </button>
        </div>

        {tracks.length > 1 && (
          <ol className="mt-6 max-h-56 space-y-1 overflow-y-auto pr-1" aria-label="Lista de composiciones">
            {tracks.map((t, i) => (
              <li key={t._id}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === index ? 'true' : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm transition-colors',
                    i === index ? 'bg-cuncuna-yellow-light font-semibold' : 'hover:bg-cuncuna-cream'
                  )}
                >
                  <span className="w-5 text-cuncuna-gray-soft">{i === index && playing ? '♪' : i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{t.title || 'Sin título'}</span>
                  <span className="text-xs text-cuncuna-gray-soft">{formatDuration(t.duration)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
