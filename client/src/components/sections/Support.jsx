import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import SectionTitle from '../ui/SectionTitle';
import Highlight from '../ui/Highlight';
import Blob from '../ui/Blob';
import WhatsAppButton from '../ui/WhatsAppButton';
import Pagination from '../ui/Pagination';
import Lightbox from '../ui/Lightbox';
import { PlayIcon } from '../ui/Icons';
import { useMedia } from '../../hooks/useMedia';
import { getSrcSet, getVideoPoster, getVideoUrl, transformUrl } from '../../lib/cloudinary';
import { cn } from '../../lib/utils';
import { STATIC_MOTION } from '../../lib/motion';

const ease = [0.45, 0, 0.55, 1];

/* Small illustrations made with brand shapes */
function HomeIllustration() {
  return (
    <svg viewBox="0 0 120 100" className="h-24 w-28" aria-hidden="true">
      <path d="M20 50 60 18l40 32v38a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4Z" fill="#F9E4A0" stroke="#4A4A4A" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="50" y="62" width="20" height="30" rx="8" fill="#FDB0B8" stroke="#4A4A4A" strokeWidth="2.5" />
      <text x="82" y="44" fontSize="22" fill="#4A4A4A">♪</text>
      <text x="26" y="36" fontSize="16" fill="#4A4A4A">♫</text>
    </svg>
  );
}
function TalkIllustration() {
  return (
    <svg viewBox="0 0 120 100" className="h-24 w-28" aria-hidden="true">
      <path d="M14 22c0-7 6-12 13-12h40c7 0 13 5 13 12v20c0 7-6 12-13 12H40l-14 12V54c-7-1-12-6-12-12Z" fill="#C5E5F5" stroke="#4A4A4A" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M58 46c0-6 5-10 11-10h28c6 0 11 4 11 10v16c0 6-5 10-11 10h-2v12L82 72H69c-6 0-11-4-11-10Z" fill="#FDB0B8" stroke="#4A4A4A" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="34" cy="32" r="3" fill="#4A4A4A" />
      <circle cx="47" cy="32" r="3" fill="#4A4A4A" />
      <circle cx="60" cy="32" r="3" fill="#4A4A4A" />
      <path d="M76 54c2 4 10 4 12 0" stroke="#4A4A4A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
function CommunityIllustration() {
  return (
    <svg viewBox="0 0 120 100" className="h-24 w-28" aria-hidden="true">
      <circle cx="34" cy="40" r="16" fill="#F9E4A0" stroke="#4A4A4A" strokeWidth="2.5" />
      <circle cx="86" cy="40" r="16" fill="#C5E5F5" stroke="#4A4A4A" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="12" fill="#FDB0B8" stroke="#4A4A4A" strokeWidth="2.5" />
      <path d="M16 92c2-14 10-22 18-22M104 92c-2-14-10-22-18-22M46 94c2-10 8-14 14-14s12 4 14 14" stroke="#4A4A4A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const ITEMS = [
  { title: 'Material para casa', text: 'Después de cada encuentro compartimos materiales y lineamientos de juegos.', Illustration: HomeIllustration, color: 'yellow' },
  { title: 'Consultas sobre crianza', text: 'Pato y Moni están a disposición para conversar sobre crianza, juego y estimulación.', Illustration: TalkIllustration, color: 'blue' },
  { title: 'Comunidad de familias', text: 'Fotos de las clases y un grupo para seguir acompañándonos.', Illustration: CommunityIllustration, color: 'pink' },
];

const PER_PAGE = 15;

/**
 * Class gallery as a player: a big stage that shows the selected video/photo
 * (blurred copy of it as background) + a paginated grid of small thumbnails.
 */
function ClassMoments() {
  const { items } = useMedia('gallery');
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState(null); // index open in the full-screen gallery
  const [page, setPage] = useState(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const topRef = useRef(null);
  const media = items.filter((m) => m.resourceType === 'image' || m.resourceType === 'video');
  if (!media.length) return null;

  const totalPages = Math.ceil(media.length / PER_PAGE);
  const start = (page - 1) * PER_PAGE;
  const pageItems = media.slice(start, start + PER_PAGE);
  const current = media[Math.min(active, media.length - 1)];
  const isVideo = current.resourceType === 'video';
  // Real proportions (saved from Cloudinary on upload); vertical by default.
  const ratio = current.width && current.height ? current.width / current.height : 3 / 4;
  const still = isVideo ? getVideoPoster(current.url, 1200) : transformUrl(current.url, { width: 1200, crop: 'limit' });

  const select = (i) => {
    setActive(i);
    setAutoPlay(true); // user gesture: ok to start the video
  };
  const goTo = (p) => {
    setPage(p);
    select((p - 1) * PER_PAGE);
    setAutoPlay(false);
  };

  return (
    <div id="momentos" className="mt-20 scroll-mt-28" ref={topRef}>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl font-semibold sm:text-2xl">Momentos de nuestras clases</h3>
        <p className="text-sm text-cuncuna-gray-soft">
          {active + 1} de {media.length}
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-8">
        {/* Stage: takes the shape of the current video/photo, so it fills it edge to edge */}
        <div
          className="relative mx-auto h-[min(70vh,34rem)] max-w-full overflow-hidden rounded-[2rem] bg-cuncuna-gray-dark shadow-soft lg:max-w-[48rem]"
          style={{ aspectRatio: ratio }}
        >
          {isVideo ? (
            <video
              key={current._id}
              src={getVideoUrl(current.url)}
              poster={still}
              controls
              playsInline
              preload="none"
              autoPlay={autoPlay}
              className="absolute inset-0 h-full w-full object-cover"
              aria-label={current.alt || 'Video de una clase de Cuncuna'}
            />
          ) : (
            <img
              key={current._id}
              onClick={() => setViewer(active)}
              src={still}
              srcSet={getSrcSet(current.url, { widths: [800, 1200, 1600] })}
              sizes="(min-width: 1024px) 60vw, 100vw"
              alt={current.alt || 'Momento de una clase de Cuncuna'}
              className="absolute inset-0 h-full w-full cursor-zoom-in object-cover transition-transform duration-700 hover:scale-105"
            />
          )}
          <button
            type="button"
            onClick={() => setViewer(active)}
            className="absolute right-3 top-3 z-[1] inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2.5 text-xs font-semibold text-cuncuna-gray-dark shadow-bubble transition hover:bg-white"
            aria-label="Ver en grande"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
            Ver en grande
          </button>
        </div>
        <Lightbox items={media} index={viewer} onClose={() => setViewer(null)} onChange={(i) => { setViewer(i); setActive(i); }} />

        {/* Thumbnails */}
        <div className="flex flex-col">
          <ul className="grid grid-cols-5 gap-2 sm:gap-3" aria-label="Elegí un video o foto">
            {pageItems.map((m, j) => {
              const i = start + j;
              const video = m.resourceType === 'video';
              const selected = i === active;
              return (
                <li key={m._id}>
                  <button
                    type="button"
                    onClick={() => select(i)}
                    aria-pressed={selected}
                    aria-label={`${video ? 'Ver video' : 'Ver foto'} ${i + 1}`}
                    className={cn(
                      'relative block aspect-square w-full overflow-hidden rounded-2xl ring-offset-2 ring-offset-cuncuna-cream transition',
                      selected ? 'ring-4 ring-cuncuna-pink-deep' : 'opacity-85 hover:opacity-100'
                    )}
                  >
                    <img
                      src={video ? getVideoPoster(m.url, 240) : transformUrl(m.url, { width: 240, height: 240 })}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    {video && (
                      <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 shadow">
                        <PlayIcon className="ml-0.5 h-3 w-3" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination page={page} totalPages={totalPages} onChange={goTo} className="mt-6 lg:mt-auto lg:pt-6" label="Páginas de la galería" />
        </div>
      </div>
    </div>
  );
}

export default function Support() {
  return (
    <section id="acompanamiento" className="relative overflow-hidden py-24 sm:py-32" aria-labelledby="support-title">
      {/* Big & small shapes accompanying each other */}
      <Blob shape={0} color="blue" className="absolute -left-40 top-10 h-[34rem] w-[34rem]" opacity={0.45} />
      <Blob shape={5} color="yellow" className="absolute left-[18rem] top-[22rem] hidden h-40 w-40 lg:block" opacity={0.7} />

      <div className="container-cuncuna relative z-[2] grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <SectionTitle
            eyebrow="Acompañamiento a las familias"
            dot="blue"
            title={
              <span id="support-title">
                Acompañamos a las familias <Highlight>más allá</Highlight> del taller
              </span>
            }
          />
          <motion.div
            className="text-body mt-6 max-w-xl space-y-4"
            initial={STATIC_MOTION ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease }}
          >
            <p>
              Cuncuna es también un espacio de orientación y acompañamiento para las familias. Después de cada encuentro,
              compartimos materiales, propuestas de juego y fotografías de las clases, con el propósito de dar continuidad en
              casa a las experiencias vividas en el taller.
            </p>
            <p>
              Sus coordinadoras, Patricia Vitalone, licenciada en Ciencias para la Familia, y Mónica Galván Moreno, psicóloga y
              especialista en estimulación temprana, están a disposición de las familias para escuchar sus inquietudes, brindar
              orientación y ofrecer recursos relacionados con la crianza, el juego y el desarrollo infantil.
            </p>
            <p>
              Buscamos construir vínculos de confianza y cercanía con las familias, acompañándolas en los desafíos y
              descubrimientos propios de los primeros años de vida de sus hijos.
            </p>
          </motion.div>
          <div className="mt-8">
            <WhatsAppButton messageKey="support" size="lg">
              Consultanos sobre crianza y juego
            </WhatsAppButton>
          </div>
        </div>

        <ul className="grid gap-6">
          {ITEMS.map(({ title, text, Illustration, color }, i) => (
            <motion.li
              key={title}
              className={cn(
                'flex items-center gap-5 bg-white/80 p-5 shadow-soft backdrop-blur sm:p-6',
                i % 2 ? 'card-organic-2 lg:ml-16' : 'card-organic',
                i === 2 && 'lg:ml-6'
              )}
              initial={STATIC_MOTION ? false : { opacity: 0, x: 0 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.8, ease, delay: i * 0.15 }}
              whileHover={{ scale: 1.03, x: -6, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
            >
              <div className="relative shrink-0">
                <Blob shape={i + 2} color={color} className="absolute inset-[-10%] h-[120%] w-[120%]" opacity={0.45} />
                <div className="relative">
                  <Illustration />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-cuncuna-gray-dark/80">{text}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="container-cuncuna relative z-[2]">
        <ClassMoments />
      </div>
    </section>
  );
}
