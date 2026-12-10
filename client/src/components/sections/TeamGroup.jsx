import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Blob from '../ui/Blob';
import Highlight from '../ui/Highlight';
import { useMedia } from '../../hooks/useMedia';
import { cn } from '../../lib/utils';
import { getSrcSet, transformUrl } from '../../lib/cloudinary';
import { STATIC_MOTION } from '../../lib/motion';

const SLIDE_MS = 6000;
const ASPECT = 5 / 4; // group photos are usually horizontal

// Texts provided by Cuncuna (one string per paragraph). The last one (guest musicians) is highlighted.
const PARAGRAPHS = [
  'Somos un equipo interdisciplinario de mujeres formadas en psicología, música, fonoaudiología y ciencias para la familia, unidas por una mirada compartida y respetuosa de la infancia.',
  'Cada una aporta sus conocimientos, su experiencia, su sensibilidad y su creatividad para dar vida a propuestas que integran la música, el juego y el aprendizaje en un ambiente cálido y cuidado.',
  'Trabajamos en conjunto para acompañar el desarrollo de los niños y fortalecer los vínculos familiares, respetando la singularidad y los ritmos de cada niño.',
];
const GUESTS_TEXT =
  'Contamos, además, con la participación de músicos invitados que enriquecen nuestra propuesta con sus instrumentos y experiencias, acercando a las familias a la riqueza de la música en vivo.';

/** No photos yet: soft overlapping blobs, like a watercolor stain of the group. */
function Placeholder() {
  return (
    <div className="relative" style={{ aspectRatio: ASPECT }} aria-hidden="true">
      <Blob shape={1} color="yellow" className="absolute left-0 top-[6%] h-[78%] w-[62%]" opacity={0.9} />
      <Blob shape={4} color="pink" className="absolute right-[4%] top-0 h-[70%] w-[56%]" opacity={0.85} />
      <Blob shape={6} color="blue" className="absolute bottom-0 left-[26%] h-[62%] w-[50%]" opacity={0.85} />
      <span className="absolute inset-0 flex items-center justify-center text-6xl">💞</span>
    </div>
  );
}

const ratioOf = (p) => (p.width && p.height ? p.width / p.height : ASPECT);

/**
 * Photos of the whole team (admin category "Grupo"). They are shown WHOLE (never cropped:
 * it's a group photo, faces are at the edges), with rounded corners over a watercolor blob.
 * Several photos crossfade softly; a smaller one peeks out beside (collage).
 */
function GroupPhotos({ photos }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const many = photos.length > 1;

  useEffect(() => {
    if (!many || reduce) return undefined;
    const t = setTimeout(() => setActive((i) => (i + 1) % photos.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, many, reduce, photos.length]);

  // The box takes the shape of the tallest photo, so no photo needs cropping and the page never jumps.
  const boxRatio = Math.max(0.75, Math.min(...photos.map(ratioOf)));
  const next = photos[(active + 1) % photos.length];

  return (
    <div className="relative">
      <div className="relative" style={{ aspectRatio: boxRatio }}>
        <Blob shape={3} color="yellow" className="absolute -right-[5%] -top-[6%] h-[85%] w-[85%]" opacity={0.75} />
        <Blob shape={6} color="blue" className="absolute -bottom-[6%] -left-[5%] h-[55%] w-[55%]" opacity={0.6} />
        {photos.map((p, i) => (
          <div
            key={p._id}
            className={cn(
              'absolute inset-0 flex items-center justify-center transition-opacity duration-1000 ease-in-out',
              i === active ? 'opacity-100' : 'opacity-0'
            )}
            aria-hidden={i === active ? undefined : 'true'}
          >
            <img
              src={transformUrl(p.url, { width: 1400, crop: 'limit' })}
              srcSet={getSrcSet(p.url, { widths: [480, 800, 1200] })}
              sizes="(min-width: 1024px) 384px, 304px"
              alt={p.alt || 'El equipo de Cuncuna'}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className="relative max-h-full max-w-full rounded-[2.25rem] object-contain shadow-soft"
            />
          </div>
        ))}
      </div>

      {/* Collage: a smaller photo (the next one), also whole */}
      {many && (
        <div className="absolute -bottom-10 -left-3 w-[34%] rotate-[-4deg] sm:-left-6">
          <img
            key={next._id}
            src={transformUrl(next.url, { width: 480, crop: 'limit' })}
            alt=""
            loading="lazy"
            className="h-auto w-full rounded-[1.5rem] border-4 border-white object-contain shadow-soft"
          />
        </div>
      )}

      {many && (
        <div className="mt-14 flex justify-center gap-2" role="group" aria-label="Fotos del equipo">
          {photos.map((p, i) => (
            <button
              key={p._id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-pressed={i === active}
              className="flex h-6 items-center px-0.5"
            >
              <span className={cn('block h-2.5 rounded-full transition-all', i === active ? 'w-8 bg-cuncuna-pink-deep' : 'w-2.5 bg-cuncuna-gray/50')} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** “Somos Cuncuna”: the team as a group, before the individual cards. */
export default function TeamGroup({ targetId }) {
  const { items } = useMedia('group');
  const photos = items.filter((m) => m.resourceType === 'image');

  const goToCards = (e) => {
    e.preventDefault();
    document.getElementById(targetId)?.scrollIntoView({ behavior: reduceMotionPref() ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <motion.div
      className="mt-16 grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16"
      initial={STATIC_MOTION ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.8, ease: [0.45, 0, 0.55, 1] }}
    >
      <div className="mx-auto w-full max-w-[19rem] sm:max-w-sm lg:max-w-[24rem]">{photos.length ? <GroupPhotos photos={photos} /> : <Placeholder />}</div>

      <div className="text-center lg:text-left">
        <h3 className="text-[clamp(1.9rem,4vw,3rem)] font-bold leading-tight tracking-tight">
          Somos <Highlight>Cuncuna</Highlight>
        </h3>
        <div className="text-body mx-auto mt-5 max-w-xl space-y-4 text-left lg:mx-0">
          {PARAGRAPHS.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
          {/* Guest musicians: slightly highlighted */}
          <p className="flex gap-3 rounded-[1.5rem] bg-white/70 px-5 py-4">
            <span className="text-2xl leading-none" aria-hidden="true">
              🎻
            </span>
            <span>{GUESTS_TEXT}</span>
          </p>
        </div>
        <a
          href={`#${targetId}`}
          onClick={goToCards}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/80 px-5 py-3 font-semibold shadow-bubble transition-colors hover:bg-white"
        >
          Conocé a cada integrante <span aria-hidden="true">👇</span>
        </a>
      </div>
    </motion.div>
  );
}

function reduceMotionPref() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
