import { useState } from 'react';
import Blob from './Blob';
import Flipbook from './Flipbook';
import WhatsAppButton from './WhatsAppButton';
import { useLogo } from '../../hooks/useMedia';
import { SITE } from '../../data/site';
import { cn } from '../../lib/utils';
import { transformUrl } from '../../lib/cloudinary';
import { youTubeEmbed, youTubeId, youTubeThumb } from '../../lib/youtube';

// A material (src/data/materials.js) as a book of the website: designed cover, colorful pages,
// chapter openers, game cards, rhyme pages… read with the same page-turn as the e-book.

const LIGHT = { yellow: 'bg-cuncuna-yellow-light', pink: 'bg-cuncuna-pink-light', blue: 'bg-cuncuna-blue-light' };
const STRONG = { yellow: 'bg-cuncuna-yellow', pink: 'bg-cuncuna-pink', blue: 'bg-cuncuna-blue' };
const NEXT = { yellow: 'pink', pink: 'blue', blue: 'yellow' };

const logoSrc = (logo, w = 360) =>
  logo && logo.format !== 'svg'
    ? logo.url.replace('/upload/', `/upload/e_trim/f_auto,q_auto,w_${w},c_limit/`)
    : logo?.url || '/images/logo-fallback.png';

/* ── Blocks ───────────────────────────────────────────────────────────────── */

function Block({ b, color }) {
  const next = NEXT[color];
  switch (b.type) {
    case 'lead':
      return <p className="text-[1.15rem] font-medium leading-relaxed text-cuncuna-ink sm:text-xl">{b.text}</p>;
    case 'p':
      return <p>{b.text}</p>;
    case 'phrase':
      return (
        <p className="relative pl-5 text-[1.1rem] font-bold leading-snug text-cuncuna-ink sm:text-xl">
          <span className={cn('absolute inset-y-1 left-0 w-1.5 rounded-full', STRONG[next])} aria-hidden="true" />
          {b.text}
        </p>
      );
    case 'chips':
      return (
        <ul className="flex flex-wrap gap-2" aria-label="Qué estimula">
          {b.items.map(([icon, text]) => (
            <li key={text} className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 text-sm font-semibold shadow-sm">
              <span aria-hidden="true">{icon}</span>
              {text}
            </li>
          ))}
        </ul>
      );
    case 'moment':
      return (
        <p className={cn('inline-flex max-w-full items-start gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-sm', STRONG[next])}>
          <span aria-hidden="true">✨</span>
          <span>
            Ideal para: <span className="font-bold text-cuncuna-ink">{b.text}</span>
          </span>
        </p>
      );
    case 'list':
      return (
        <div>
          {b.title && <p className="mb-3 font-bold text-cuncuna-ink">{b.title}</p>}
          <ul className="space-y-2.5">
            {b.items.map((it) => (
              <li key={it} className="flex gap-3">
                <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold', STRONG[next])} aria-hidden="true">
                  ✓
                </span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    case 'steps':
      return (
        <ol className="space-y-3">
          {b.items.map((it, i) => (
            <li key={it} className="flex items-center gap-4 rounded-2xl bg-white/75 p-3 pr-4 shadow-sm">
              <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-blob text-lg font-bold', STRONG[next])}>{i + 1}</span>
              <span className="font-semibold text-cuncuna-ink">{it}</span>
            </li>
          ))}
        </ol>
      );
    case 'note':
      return (
        <div className="rounded-[1.5rem] bg-white/80 p-5 shadow-sm">
          {b.title && <p className="mb-1.5 font-bold text-cuncuna-ink">💡 {b.title}</p>}
          <p>{b.text}</p>
        </div>
      );
    case 'game':
      return (
        <div className="space-y-4">
          {b.age && (
            <p className="inline-flex -rotate-2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-bubble">
              <span aria-hidden="true">🎈</span> Edad sugerida: <span className="text-cuncuna-pink-dark">{b.age}</span>
            </p>
          )}
          <div className="rounded-[1.5rem] bg-white/85 p-5 shadow-sm">
            <p className="mb-1.5 font-bold text-cuncuna-ink">🎲 Cómo jugar</p>
            <p>{b.how}</p>
          </div>
          <div className={cn('rounded-[1.5rem] p-5', STRONG[next])}>
            <p className="mb-1.5 font-bold text-cuncuna-ink">🌱 Qué estimula</p>
            <p>{b.stimulates}</p>
          </div>
        </div>
      );
    case 'tiles':
      return (
        <ul className="grid grid-cols-2 gap-3">
          {b.items.map(([icon, text, c], i) => (
            <li
              key={text}
              className={cn('flex aspect-square flex-col items-center justify-center gap-2 p-3 text-center shadow-sm', i % 2 ? 'card-organic-2' : 'card-organic', STRONG[c])}
            >
              <span className="text-4xl sm:text-5xl" aria-hidden="true">
                {icon}
              </span>
              <span className="font-bold leading-tight text-cuncuna-ink">{text}</span>
              <span className="text-xs font-semibold text-cuncuna-gray-dark/70">Capítulo {i + 1}</span>
            </li>
          ))}
        </ul>
      );
    case 'photo':
      // A photo of the material, whole, in a rounded frame with a white border.
      return (
        <figure className="mx-auto w-full max-w-[13rem] -rotate-1 sm:max-w-[14rem] overflow-hidden rounded-[1.5rem] bg-white shadow-soft ring-4 ring-white">
          <img
            src={b.url}
            alt={b.alt || ''}
            loading="lazy"
            className="h-full w-full object-cover"
            style={b.ratio ? { aspectRatio: b.ratio } : undefined}
          />
        </figure>
      );
    case 'signature':
      return <p className="pt-2 text-right text-lg font-semibold italic text-cuncuna-pink-dark">{b.text} 💛</p>;
    case 'cta':
      return (
        <div className="flex flex-col items-center gap-3 pt-2 text-center">
          <WhatsAppButton messageKey="resources" size="lg">
            Escribinos por WhatsApp
          </WhatsAppButton>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white/85 px-5 py-2.5 text-sm font-semibold shadow-bubble transition-colors hover:bg-white"
          >
            📸 Seguinos en Instagram {SITE.instagramHandle}
          </a>
        </div>
      );
    default:
      return null;
  }
}

function Blocks({ blocks, color }) {
  return (
    <div className="mt-5 space-y-4 text-[1rem] leading-[1.75] text-cuncuna-gray-dark sm:text-[1.05rem]">
      {blocks.map((b, i) => (
        <Block key={i} b={b} color={color} />
      ))}
    </div>
  );
}

/* ── Video ────────────────────────────────────────────────────────────────── */

/**
 * The page's video (YouTube link or a video uploaded to Cloudinary), in a rounded frame.
 * YouTube loads only when tapping play (lighter, no cookies before).
 */
function PageVideo({ video, title }) {
  const { url, ratio = 16 / 9 } = video;
  const [playing, setPlaying] = useState(false);
  const yt = youTubeId(url);
  const portrait = ratio < 1;
  // Vertical videos are narrower so they don't take the whole page.
  const frame = cn(
    'relative mt-5 overflow-hidden rounded-[1.5rem] bg-cuncuna-gray-dark shadow-soft ring-4 ring-white',
    portrait ? 'mx-auto w-full max-w-[17rem]' : 'w-full'
  );

  if (!yt) {
    // Own video file (Cloudinary): native player, poster = first frame.
    // Poster: a frame of the same (already cut out) video.
    const poster = url.includes('/video/upload/') ? url.replace('/video/upload/', '/video/upload/so_1/').replace(/\.mp4$/i, '.jpg') : undefined;
    return (
      <div className={frame} style={{ aspectRatio: ratio }}>
        <video
          src={url}
          poster={poster}
          controls
          playsInline
          preload="none"
          className="h-full w-full object-contain"
          aria-label={`Video: ${title}`}
        />
      </div>
    );
  }

  return (
    <div className={frame} style={{ aspectRatio: ratio }}>
      {playing ? (
        <iframe
          src={youTubeEmbed(yt, { autoplay: true })}
          title={`Video: ${title}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Ver el video: ${title}`}>
          <img src={youTubeThumb(yt, 'hqdefault')} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" aria-hidden="true" />
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cuncuna-pink text-2xl shadow-bubble transition-transform duration-300 group-hover:scale-110">
              ▶
            </span>
          </span>
          <span className="absolute bottom-3 left-4 text-sm font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.6)]">🎬 Ver la rima</span>
        </button>
      )}
    </div>
  );
}

/* ── Pages ────────────────────────────────────────────────────────────────── */

/** Illustration: the page's icon over two watercolor blobs. */
function Illustration({ icon, color, index, size = 'md' }) {
  const box = size === 'lg' ? 'h-32 w-32 sm:h-36 sm:w-36' : 'h-16 w-16 sm:h-20 sm:w-20';
  const emoji = size === 'lg' ? 'text-6xl sm:text-7xl' : 'text-3xl sm:text-4xl';
  return (
    <div className={cn('relative shrink-0', box)} aria-hidden="true">
      <Blob shape={index} color={color} className="absolute inset-0 h-full w-full" opacity={1} />
      <Blob shape={index + 3} color={NEXT[color]} className="absolute -bottom-1 -right-2 h-[40%] w-[40%]" opacity={0.95} />
      <span className={cn('absolute inset-0 flex items-center justify-center', emoji)}>{icon}</span>
    </div>
  );
}

function Page({ page, index }) {
  const { color } = page;

  // Chapter opener: full color, big illustration
  if (page.variant === 'opener') {
    return (
      <div className={cn('relative h-full overflow-hidden px-6 pb-12 pt-10 sm:px-10', STRONG[color])}>
        <Blob shape={index + 2} color={NEXT[color]} className="absolute -right-16 -top-16 h-56 w-56" opacity={0.55} />
        <Blob shape={index + 5} color="yellow" className="absolute -bottom-20 -left-16 h-56 w-56" opacity={0.45} />
        <div className="relative">
          <div className="flex justify-center">
            <div className="rounded-blob bg-white/85 p-5 shadow-soft">
              <span className="block text-6xl sm:text-7xl" aria-hidden="true">
                {page.icon}
              </span>
            </div>
          </div>
          {page.kicker && <p className="mt-5 text-center text-xs font-bold uppercase tracking-[0.25em] text-cuncuna-gray-dark/70">{page.kicker}</p>}
          <h4 className="mt-1 text-center text-[clamp(2rem,4vw,2.8rem)] font-bold leading-tight tracking-tight text-cuncuna-ink">{page.title}</h4>
          <Blocks blocks={page.blocks} color={color} />
        </div>
      </div>
    );
  }

  // Closing: very colorful, with the logo and the CTA
  if (page.variant === 'closing') {
    return <Closing page={page} index={index} />;
  }

  return (
    <div className={cn('relative h-full overflow-hidden px-6 pb-12 pt-8 sm:px-10 sm:pt-10', LIGHT[color])}>
      <Blob shape={index + 4} color={NEXT[color]} className="pointer-events-none absolute -right-20 -top-20 h-48 w-48" opacity={0.25} />
      <div className="relative">
        {page.kicker && <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-cuncuna-pink-dark">{page.kicker}</p>}
        <div className="flex items-center gap-4">
          <Illustration icon={page.icon} color={color} index={index} />
          <h4 className="text-[clamp(1.45rem,2.6vw,2rem)] font-bold leading-tight tracking-tight text-cuncuna-ink">{page.title}</h4>
        </div>
        {page.video && <PageVideo video={page.video} title={page.title} />}
        <Blocks blocks={page.blocks} color={color} />
      </div>
    </div>
  );
}

function Closing({ page, index }) {
  const logo = useLogo();
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-cuncuna-pink-light px-6 py-12 text-center sm:px-10">
      <Blob shape={index} color="yellow" className="absolute -left-20 -top-16 h-72 w-72" opacity={0.9} />
      <Blob shape={index + 3} color="blue" className="absolute -bottom-24 -right-16 h-80 w-80" opacity={0.8} />
      <Blob shape={index + 6} color="pink" className="absolute -right-10 top-10 h-40 w-40" opacity={0.9} />
      <span className="absolute left-[10%] top-[30%] text-3xl text-cuncuna-pink-deep" aria-hidden="true">♪</span>
      <span className="absolute right-[12%] top-[20%] text-4xl text-cuncuna-gray-dark/60" aria-hidden="true">♫</span>
      <div className="relative z-[1] flex max-w-sm flex-col items-center">
        <img
          src={logoSrc(logo)}
          alt="Cuncuna – Play & Music"
          className={cn('w-auto object-contain mix-blend-multiply', page.blocks.some((b) => b.type === 'photo') ? 'mb-2 h-16' : 'mb-5 h-28')}
        />
        <h4 className="text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold leading-[1.1] tracking-tight text-cuncuna-ink">{page.title}</h4>
        <div className="text-left">
          <Blocks blocks={page.blocks} color="pink" />
        </div>
      </div>
    </div>
  );
}

function Cover({ book }) {
  const logo = useLogo();
  const c = book.color;
  // Horizontal original cover (a presentation): whole, inside a frame, with the title below.
  if (book.coverUrl && book.coverLayout === 'framed') {
    return (
      <div className={cn('relative flex h-full flex-col items-center justify-center overflow-hidden px-6 py-12 text-center sm:px-10', LIGHT[c])}>
        <Blob shape={1} color={c} className="absolute -left-20 -top-16 h-72 w-72" opacity={0.95} />
        <Blob shape={4} color={NEXT[c]} className="absolute -right-16 top-1/3 h-60 w-60" opacity={0.75} />
        <Blob shape={6} color={NEXT[NEXT[c]]} className="absolute -bottom-24 left-1/4 h-72 w-72" opacity={0.6} />
        <span className="absolute bottom-[12%] right-[12%] text-4xl text-cuncuna-pink-deep" aria-hidden="true">♫</span>
        <div className="relative z-[1] w-full max-w-md">
          <div className="-rotate-2 overflow-hidden rounded-[1.25rem] bg-white p-1.5 shadow-soft">
            <img
              src={transformUrl(book.coverUrl, { width: 1000, crop: 'limit' })}
              alt={`Tapa de “${book.title}”`}
              className="aspect-video w-full rounded-[1rem] object-cover"
            />
          </div>
          <p className="eyebrow mt-8 justify-center">{book.eyebrow}</p>
          <h3 className="mt-2 text-[clamp(2rem,4.4vw,3rem)] font-bold leading-[1.05] tracking-tight text-cuncuna-ink">{book.title}</h3>
          <p className="text-body mx-auto mt-3">{book.subtitle}</p>
        </div>
      </div>
    );
  }
  // The material's original cover photo, whole, over its own background color.
  if (book.coverUrl) {
    return (
      <div className="flex h-full items-center justify-center" style={{ background: book.coverBg || '#FFFDF8' }}>
        <img
          src={transformUrl(book.coverUrl, { width: 900, crop: 'limit' })}
          alt={`Tapa de “${book.title}”`}
          className="h-full max-h-full w-full object-contain"
        />
      </div>
    );
  }
  return (
    <div className={cn('relative flex h-full items-center justify-center overflow-hidden px-6 py-14 text-center sm:px-10', LIGHT[c])}>
      <Blob shape={1} color={c} className="absolute -left-20 -top-16 h-80 w-80" opacity={0.95} />
      <Blob shape={4} color={NEXT[c]} className="absolute -right-16 top-1/4 h-64 w-64" opacity={0.75} />
      <Blob shape={6} color={NEXT[NEXT[c]]} className="absolute -bottom-24 left-1/4 h-72 w-72" opacity={0.6} />
      <span className="absolute left-[12%] top-[16%] text-4xl text-cuncuna-gray-dark/50" aria-hidden="true">♪</span>
      <span className="absolute bottom-[18%] right-[14%] text-5xl text-cuncuna-pink-deep" aria-hidden="true">♫</span>
      <div className="relative z-[1] mx-auto max-w-sm">
        <img src={logoSrc(logo)} alt="Cuncuna – Play & Music" className="mx-auto h-20 w-auto object-contain mix-blend-multiply sm:h-24" />
        <div className="mx-auto mt-6 flex h-28 w-28 items-center justify-center rounded-blob bg-white/85 shadow-soft">
          <span className="text-6xl" aria-hidden="true">
            {book.icon}
          </span>
        </div>
        <p className="eyebrow mt-6 justify-center">{book.eyebrow}</p>
        <h3 className="mt-2 text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-[1.02] tracking-tight text-cuncuna-ink">{book.title}</h3>
        <p className="text-body mx-auto mt-4">{book.subtitle}</p>
      </div>
    </div>
  );
}

/** The material as a book. `startOpen` (inside the viewer) begins on the first pages. */
export default function StoryBook({ book, startOpen = false, autoOpen = false, stickyControls = false }) {
  return (
    <Flipbook
      startOpen={startOpen}
      autoOpen={autoOpen}
      stickyControls={stickyControls}
      label={`Material: ${book.title}`}
      cover={<Cover book={book} />}
      pages={book.pages.map((p, i) => (
        <Page key={p.id} page={p} index={i} />
      ))}
      titles={book.pages.map((p) => p.title)}
    />
  );
}
