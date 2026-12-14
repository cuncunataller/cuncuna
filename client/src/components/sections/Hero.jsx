import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Blob from '../ui/Blob';
import Highlight from '../ui/Highlight';
import { useLogo, useMedia } from '../../hooks/useMedia';
import { getVideoPoster, transformUrl } from '../../lib/cloudinary';
import { cn } from '../../lib/utils';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { STATIC_MOTION } from '../../lib/motion';

const SLIDE_MS = 7000;

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: 'easeOut', delay },
});

// Quick facts parents look for first.
const FACTS = [
  { value: '6 m – 4 años', label: 'Edades', color: 'bg-cuncuna-yellow' },
  { value: 'Acompañados por un adulto', label: 'Mamá, papá o quien acompañe', color: 'bg-cuncuna-pink' },
  { value: '50 minutos', label: 'Cada encuentro', color: 'bg-cuncuna-blue' },
  { value: 'Desde 2017', label: 'En Tucumán', color: 'bg-cuncuna-yellow' },
];

/** Gallery items marked with ⭐ in the admin (videos show a still frame). */
const CACHE_KEY = 'cuncuna-hero-slides';
const readCache = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || [];
  } catch {
    return [];
  }
};

/**
 * Returns { slides, ready }. While the gallery loads it uses the slides remembered from the
 * last visit, so the photo shows right away (and never the logo fallback by mistake).
 */
function useHeroSlides() {
  const { items, status } = useMedia('gallery');
  const done = status === 'ready' || status === 'error';
  const fresh = items
    .filter((m) => m.featured && (m.resourceType === 'image' || m.resourceType === 'video'))
    .map(({ _id, url, alt, width, height, resourceType }) => ({ _id, url, alt, width, height, resourceType }));

  useEffect(() => {
    if (status !== 'ready') return;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
    } catch {
      /* private mode: no cache */
    }
  }, [status, items]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = status === 'ready' ? fresh : readCache();
  return {
    ready: done || list.length > 0,
    slides: list.map((m) => ({ ...m, still: m.resourceType === 'video' ? getVideoPoster(m.url, 2000) : m.url })),
  };
}

/** Same space as the photo while it loads: no logo flash, no jump. */
function HeroPlaceholder({ phone }) {
  return phone ? (
    <section id="inicio" className="relative pt-[96px] sm:pt-[132px]" aria-busy="true">
      <div className="container-cuncuna">
        <div className="-mx-5 aspect-[4/5] bg-cuncuna-cream-deep sm:-mx-8" />
      </div>
    </section>
  ) : (
    <section id="inicio" className="relative pt-[96px] sm:pt-[132px]" aria-busy="true">
      <div className="aspect-video w-full bg-cuncuna-cream-deep" />
    </section>
  );
}

function HeroText({ onPhoto = false }) {
  return (
    <>
      <motion.p
        className={cn('eyebrow mb-5', onPhoto && '!text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]')}
        {...fade(0)}
      >
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-cuncuna-pink-deep" aria-hidden="true" />
        Estimulación musical · Tucumán
      </motion.p>

      <motion.h1
        className={cn(
          'font-bold leading-[1.02] tracking-tight',
          onPhoto ? 'text-[clamp(2.6rem,6vw,5rem)] !text-white [text-shadow:0_2px_4px_rgba(0,0,0,0.45),0_4px_28px_rgba(0,0,0,0.55)]' : 'text-[clamp(2.6rem,6.5vw,5rem)]'
        )}
        {...fade(0.05)}
      >
        Cuncuna <span className="text-cuncuna-pink">–</span>{" "}
        <br />
        Play &amp; <Highlight className={onPhoto ? '!text-white' : undefined}>Music</Highlight>
      </motion.h1>

    </>
  );
}

function Facts({ className }) {
  return (
    <div className={cn('container-cuncuna relative z-[3]', className)}>
      <dl className="grid grid-cols-2 gap-3 rounded-[2rem] bg-white/95 p-3 shadow-soft backdrop-blur sm:gap-4 sm:p-4 lg:grid-cols-4">
        {FACTS.map((f) => (
          <div key={f.value} className="lift flex flex-col items-start gap-2 rounded-[1.5rem] px-3 py-3 hover:bg-cuncuna-cream sm:flex-row sm:items-center sm:gap-3 sm:px-4">
            <span className={`h-8 w-8 shrink-0 rounded-blob sm:h-10 sm:w-10 ${f.color}`} aria-hidden="true" />
            <div className="min-w-0">
              <dt className="sr-only">{f.label}</dt>
              <dd className="text-base font-semibold leading-tight sm:text-lg">{f.value}</dd>
              <dd className="text-xs text-cuncuna-gray-soft sm:text-sm">{f.label}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * Full-screen background hero (no borders). Photos are smart-cropped by Cloudinary
 * so the main subject stays in frame.
 */
/** Cloudinary smart crop to a given box (g_auto keeps the subject). */
const smartCrop = (url, w, h) =>
  url.replace('/upload/', `/upload/f_auto,q_auto,c_fill,g_auto,w_${w},h_${h}/`);

/** The whole photo, never cropped (only resized). */
const wholePhoto = (url, w) => url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${w}/`);

/** width / height of a slide (16:9 if unknown). */
const ratioOf = (s) => (s.width && s.height ? s.width / s.height : 16 / 9);

function PhotoHero({ slides }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  const current = slides[active] || slides[0];
  const playVideo = current.resourceType === 'video' && !reduce;
  const next = () => setActive((i) => (i + 1) % slides.length);

  // Photos stay 7 s; a playing video moves on when it ends (onEnded).
  useEffect(() => {
    if (reduce || slides.length < 2 || playVideo) return undefined;
    const t = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(t);
  }, [reduce, slides.length, active, playVideo]);

  const boxRatio = Math.min(...slides.map(ratioOf));
  const fade = (isActive) =>
    cn('transition-opacity duration-[1500ms] ease-in-out', isActive ? 'opacity-100' : 'pointer-events-none opacity-0');

  return (
    <section id="inicio" className="relative pt-[96px] sm:pt-[132px]">
      {/* The box takes the shape of the photo, so it is shown WHOLE (never cropped).
          With several photos, the tallest one sets the shape. */}
      <div className="relative overflow-hidden bg-cuncuna-cream-deep" style={{ aspectRatio: boxRatio }}>
        {slides.map((s, i) => {
          const isActive = i === active;
          return (
            <div key={s._id} className={cn('absolute inset-0', fade(isActive))} aria-hidden={isActive ? undefined : 'true'}>
              <picture>
                <source media="(min-width: 1440px)" srcSet={wholePhoto(s.still, 2400)} />
                <img
                  src={wholePhoto(s.still, 1600)}
                  alt={isActive ? s.alt || 'Una clase de música en Cuncuna' : ''}
                  loading={i === 0 ? 'eager' : 'lazy'}
                fetchpriority={i === 0 ? 'high' : 'low'}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </picture>
            </div>
          );
        })}

        {/* The active video plays muted, whole, on top of its blurred fill */}
        {playVideo && (
          <video
            key={current._id}
            src={transformUrl(current.url, { width: 1280, crop: 'limit', format: null })}
            poster={transformUrl(current.still, { width: 1600, crop: 'limit' })}
            autoPlay
            muted
            playsInline
            loop={slides.length === 1}
            onEnded={slides.length > 1 ? next : undefined}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Soft dark shade only where the text sits (bottom on mobile, left on desktop) */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent lg:bg-gradient-to-r lg:from-black/65 lg:via-black/30 lg:to-transparent lg:to-70%"
          aria-hidden="true"
        />

        <div className="container-cuncuna absolute inset-0 z-[2] flex items-center py-8">
          <div className="max-w-2xl">
            <HeroText onPhoto />
          </div>
        </div>

        {slides.length > 1 && (
          <div className="absolute right-5 top-1/2 z-[2] hidden -translate-y-1/2 flex-col gap-2 sm:flex lg:right-8" role="group" aria-label="Fotos y videos del inicio">
            {slides.map((s, i) => (
              <button
                key={s._id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver ${s.resourceType === 'video' ? 'video' : 'foto'} ${i + 1}`}
                aria-pressed={i === active}
                className={cn('w-2.5 rounded-full shadow transition-all', i === active ? 'h-8 bg-cuncuna-pink' : 'h-2.5 bg-white/80 hover:bg-white')}
              />
            ))}
          </div>
        )}
      </div>

      <Facts className="mt-8 sm:mt-10" />
    </section>
  );
}

/**
 * Phones/tablets: the featured photo/video is shown WHOLE at its own proportions
 * (it shrinks to fit the screen if needed), with the title over its lower part.
 */
/** Phones: the hero photo is never wider than 4:3 (wider ones are cropped to it). */
const PHONE_MAX_RATIO = 4 / 3;

function MobilePhotoHero({ slides }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const current = slides[active] || slides[0];
  // Phones: no autoplay video in the hero (heavy on data and CPU); its still frame is shown instead.
  const playVideo = false;
  const next = () => setActive((i) => (i + 1) % slides.length);

  useEffect(() => {
    if (reduce || slides.length < 2 || playVideo) return undefined;
    const t = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(t);
  }, [reduce, slides.length, active, playVideo]);

  // One box for every slide (the page never jumps; slides crossfade with CSS). It takes the shape
  // of the photo, but never wider than 4:3: a panoramic photo would be a thin strip on a phone,
  // so it fills a 4:3 box keeping its center.
  const boxRatio = Math.min(PHONE_MAX_RATIO, ...slides.map(ratioOf));
  const h = Math.round(1080 / boxRatio);
  // The title goes on the photo only with vertical photos; otherwise below it, so it doesn't cover the kids.
  const titleOnPhoto = boxRatio < 1;
  const layer = 'absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out';
  // Wider photos than the box are cut to it from the center (the sides go); the others are shown whole.
  const phoneSrc = (url, r) => (r > boxRatio + 0.01 ? url.replace('/upload/', `/upload/f_auto,q_auto,c_fill,g_center,w_1080,h_${h}/`) : wholePhoto(url, 1080));

  return (
    <section id="inicio" className="relative pt-[96px] sm:pt-[132px]">
      <div className="container-cuncuna">
        <div className="relative -mx-5 overflow-hidden bg-cuncuna-cream-deep sm:-mx-8" style={{ aspectRatio: `1080 / ${h}` }}>
          {slides.map((s, i) => {
            const on = i === active;
            if (on && playVideo) {
              return (
                <video
                  key={s._id}
                  src={transformUrl(s.url, { width: 1080, crop: 'limit', format: null })}
                  poster={phoneSrc(s.still, ratioOf(s))}
                  autoPlay
                  muted
                  playsInline
                  loop={slides.length === 1}
                  onEnded={slides.length > 1 ? next : undefined}
                  aria-hidden="true"
                  className={layer}
                />
              );
            }
            return (
              <img
                key={s._id}
                src={phoneSrc(s.still, ratioOf(s))}
                alt={on ? s.alt || 'Una clase de música en Cuncuna' : ''}
                aria-hidden={on ? undefined : 'true'}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchpriority={i === 0 ? 'high' : 'low'}
                className={cn(layer, on ? 'opacity-100' : 'opacity-0')}
              />
            );
          })}
          {/* Title inside the image, like on desktop */}
          {titleOnPhoto && (
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-black/25 to-transparent px-5 pb-5 sm:px-8 sm:pb-8">
              <div>
                <HeroText onPhoto />
              </div>
            </div>
          )}
        </div>
        {!titleOnPhoto && (
          <div className="mt-6">
            <HeroText />
          </div>
        )}

        {slides.length > 1 && (
          <div className="mt-4 flex justify-center gap-2" role="group" aria-label="Fotos y videos del inicio">
            {slides.map((s, i) => (
              <button
                key={s._id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver ${s.resourceType === 'video' ? 'video' : 'foto'} ${i + 1}`}
                aria-pressed={i === active}
                className={cn('h-2.5 rounded-full transition-all', i === active ? 'w-8 bg-cuncuna-pink-deep' : 'w-2.5 bg-cuncuna-gray/50')}
              />
            ))}
          </div>
        )}
      </div>

      <Facts className="mt-8" />
    </section>
  );
}

/** Without featured photos: text + big logo. */
function LogoHero() {
  const logo = useLogo();
  const logoSrc = !logo
    ? '/images/logo-fallback.png'
    : logo.format === 'svg'
      ? logo.url
      : logo.url.replace('/upload/', '/upload/e_trim/f_auto,q_auto,w_900,c_limit/');

  return (
    <section id="inicio" className="relative overflow-hidden pb-16 pt-32 sm:pt-36 lg:pt-44">
      <Blob shape={1} color="yellow" className="absolute -left-40 -top-32 h-[30rem] w-[30rem]" opacity={0.45} />
      <Blob shape={4} color="blue" className="absolute -bottom-40 -right-56 h-[26rem] w-[26rem]" opacity={0.25} />

      <div className="container-cuncuna relative z-[2] grid items-center gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
        <div>
          <HeroText />
        </div>
        <motion.div
          className="relative mx-auto flex w-full max-w-[520px] items-center justify-center"
          style={{ aspectRatio: 0.95 }}
          initial={STATIC_MOTION ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.2 }}
        >
          <div className="absolute inset-[6%] rounded-full bg-white/70 blur-2xl" aria-hidden="true" />
          <img
            src={logoSrc}
            alt="Cuncuna – Play & Music"
            className="relative w-[78%] max-w-[26rem] object-contain"
            onError={(e) => {
              e.currentTarget.src = '/images/logo-fallback.png';
            }}
          />
        </motion.div>
      </div>

      <Facts className="mt-16 sm:mt-20" />
    </section>
  );
}

export default function Hero() {
  const { slides: all, ready } = useHeroSlides();
  // Show each screen the photos with its own shape, so nothing gets cut:
  // landscape photos on wide screens, portrait photos on phones.
  const wide = useMediaQuery('(min-aspect-ratio: 1/1)');
  const fits = all.filter((m) => (m.width && m.height ? (wide ? m.width >= m.height : m.height > m.width) : true));
  const slides = fits.length ? fits : all;
  const phone = useMediaQuery('(max-width: 1023px)');
  if (!ready) return <HeroPlaceholder phone={phone} />;
  if (!slides.length) return <LogoHero />;
  return phone ? <MobilePhotoHero slides={slides} /> : <PhotoHero slides={slides} />;
}
