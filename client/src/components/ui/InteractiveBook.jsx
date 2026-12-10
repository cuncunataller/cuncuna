import { useState } from 'react';
import Blob from './Blob';
import Flipbook from './Flipbook';
import WhatsAppButton from './WhatsAppButton';
import { useLogo } from '../../hooks/useMedia';
import { SITE } from '../../data/site';
import { EBOOK, EBOOK_EMBEDS, EBOOK_PAGES } from '../../data/ebook';
import { cn } from '../../lib/utils';

const BG = { yellow: 'bg-cuncuna-yellow-light', pink: 'bg-cuncuna-pink-light', blue: 'bg-cuncuna-blue-light' };
const BOX = { yellow: 'bg-cuncuna-yellow', pink: 'bg-cuncuna-pink', blue: 'bg-cuncuna-blue' };
const NEXT_COLOR = { yellow: 'pink', pink: 'blue', blue: 'yellow' };

const logoSrc = (logo) =>
  logo && logo.format !== 'svg'
    ? logo.url.replace('/upload/', '/upload/e_trim/f_auto,q_auto,w_480,c_limit/')
    : logo?.url || '/images/logo-fallback.png';

/* ── Content blocks ───────────────────────────────────────────────────────── */

/** A Canva material embedded in the page (same shape as the design: no black bars). */
function Embed({ id, pageTitle }) {
  const e = EBOOK_EMBEDS.find((x) => x.id === id);
  if (!e) return null;
  return (
    <figure className="mx-auto w-full max-w-sm">
      {(e.title !== pageTitle || e.text) && (
        <figcaption className="mb-3">
          {e.title !== pageTitle && <span className="block text-lg font-bold">{e.title}</span>}
          {e.text && <span className="block text-sm text-cuncuna-gray-dark/75">{e.text}</span>}
        </figcaption>
      )}
      <div className="relative w-full overflow-hidden rounded-3xl bg-white shadow-soft" style={{ aspectRatio: e.ratio || 1 / 1.41 }}>
        {/* Slightly larger than the frame: hides the thin dark line Canva draws on the edges */}
        <iframe
          src={e.url}
          title={e.title}
          loading="lazy"
          allow="fullscreen"
          allowFullScreen
          className="absolute -left-[3px] -top-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] max-w-none border-0"
        />
      </div>
    </figure>
  );
}

function Blocks({ page }) {
  return (
    <div className="mt-6 space-y-5 text-[1.02rem] leading-[1.8] text-cuncuna-gray-dark sm:text-lg lg:text-[1.05rem] [&>*:not(.ebook-wide)]:max-w-[65ch]">
      {page.blocks.map((b, i) => {
        if (b.type === 'p') return <p key={i}>{b.text}</p>;
        if (b.type === 'phrase')
          return (
            <p key={i} className="py-1 text-[clamp(1.25rem,2.2vw,1.55rem)] font-bold leading-snug text-cuncuna-ink">
              {b.text}
            </p>
          );
        if (b.type === 'quote')
          return (
            <blockquote key={i} className="relative my-2 rounded-[2rem] bg-white/70 px-6 py-6 sm:px-8">
              <span className="absolute -top-5 left-5 text-6xl font-bold leading-none text-cuncuna-pink-deep" aria-hidden="true">
                “
              </span>
              <p className="text-[clamp(1.1rem,1.9vw,1.35rem)] font-medium italic leading-relaxed">{b.text}</p>
            </blockquote>
          );
        if (b.type === 'box')
          return (
            <div key={i} className={cn('rounded-[1.75rem] p-5 sm:p-6', BOX[NEXT_COLOR[page.color]])}>
              <p className="mb-2 text-lg font-bold text-cuncuna-ink">{b.title}</p>
              {b.list ? (
                <ul className="space-y-2">
                  {b.list.map((li) => (
                    <li key={li} className="flex gap-3">
                      <span aria-hidden="true">♪</span>
                      <span>{li}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{b.text}</p>
              )}
            </div>
          );
        if (b.type === 'embed')
          return (
            <div key={i} className="ebook-wide">
              <Embed id={b.id} pageTitle={page.title} />
            </div>
          );
        if (b.type === 'cta')
          return (
            <div key={i} className="ebook-wide flex flex-col items-center gap-3 pt-4 text-center">
              {page.title !== '¿Querés más ideas para jugar en casa?' && <p className="text-lg font-semibold">¿Querés más ideas para jugar en casa?</p>}
              <WhatsAppButton messageKey="resources">Escribinos</WhatsAppButton>
            </div>
          );
        return null;
      })}
    </div>
  );
}

function PageHeader({ page }) {
  const i = EBOOK_PAGES.indexOf(page);
  return (
    <div className="flex items-center gap-4 sm:gap-5">
      {/* Simple illustration: icon over two small blobs */}
      <div className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20" aria-hidden="true">
        <Blob shape={i} color={page.color} className="absolute inset-0 h-full w-full" opacity={1} />
        <Blob shape={i + 3} color={NEXT_COLOR[page.color]} className="absolute -bottom-1 -right-2 h-8 w-8" opacity={0.95} />
        <span className="absolute inset-0 flex items-center justify-center text-3xl">{page.icon}</span>
      </div>
      <h4 className="text-[clamp(1.4rem,2.6vw,2rem)] font-bold leading-tight tracking-tight">{page.title}</h4>
    </div>
  );
}

/** Last page: big, colorful invitation to write on WhatsApp (and follow on Instagram). */
function ClosingPage({ page }) {
  const logo = useLogo();
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-cuncuna-pink-light px-6 py-12 text-center sm:px-10">
      <Blob shape={2} color="yellow" className="absolute -left-20 -top-16 h-72 w-72" opacity={0.9} />
      <Blob shape={5} color="blue" className="absolute -bottom-24 -right-16 h-80 w-80" opacity={0.8} />
      <Blob shape={7} color="pink" className="absolute -right-10 top-10 h-40 w-40" opacity={0.9} />
      <span className="absolute left-[12%] top-[38%] text-3xl text-cuncuna-pink-deep" aria-hidden="true">♪</span>
      <span className="absolute right-[14%] top-[24%] text-4xl text-cuncuna-gray-dark/60" aria-hidden="true">♫</span>
      <span className="absolute bottom-[18%] left-[16%] text-3xl text-cuncuna-yellow-deep" aria-hidden="true">♥</span>

      <div className="relative z-[1] flex max-w-sm flex-col items-center">
        {/* The Cuncuna logo, big, straight on the page (multiply: its light background disappears) */}
        <img src={logoSrc(logo)} alt="Cuncuna – Play & Music" className="mb-6 h-32 w-auto object-contain mix-blend-multiply sm:h-36" />
        <h4 className="text-[clamp(1.7rem,3.2vw,2.5rem)] font-bold leading-[1.1] tracking-tight text-cuncuna-ink">{page.title}</h4>
        <p className="mt-4 text-lg leading-relaxed text-cuncuna-gray-dark">
          Escribinos y te compartimos más propuestas para seguir <strong>jugando, cantando y conectando</strong> en familia 💛
        </p>
        <div className="mt-7">
          <WhatsAppButton messageKey="resources" size="lg">
            Escribinos por WhatsApp
          </WhatsAppButton>
        </div>
        <a
          href={SITE.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/85 px-5 py-2.5 text-sm font-semibold shadow-bubble transition-colors hover:bg-white"
        >
          📸 Seguinos en Instagram {SITE.instagramHandle}
        </a>
      </div>
    </div>
  );
}

/** One page of the book: fills its sheet with its own color. */
function BookPage({ page }) {
  if (page.blocks.some((b) => b.type === 'cta') && page.blocks.length === 1) return <ClosingPage page={page} />;
  return (
    <div className={cn('h-full px-6 pb-12 pt-8 sm:px-10 sm:pt-10 lg:px-12', BG[page.color])}>
      <PageHeader page={page} />
      <Blocks page={page} />
    </div>
  );
}

function Cover() {
  const logo = useLogo();
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-cuncuna-cream px-6 py-14 text-center sm:px-10">
      <Blob shape={1} color="yellow" className="absolute -left-16 -top-12 h-72 w-72" opacity={0.75} />
      <Blob shape={4} color="pink" className="absolute -right-14 top-1/4 h-64 w-64" opacity={0.6} />
      <Blob shape={6} color="blue" className="absolute -bottom-20 left-1/4 h-64 w-64" opacity={0.55} />
      <div className="relative z-[1] mx-auto max-w-md">
        <img src={logoSrc(logo)} alt="Cuncuna – Play & Music" className="mx-auto h-28 w-auto object-contain sm:h-32" />
        <p className="eyebrow mt-6 justify-center">E-book para familias</p>
        <h3 className="mt-2 text-[clamp(2rem,4.5vw,3rem)] font-bold leading-[1.05] tracking-tight text-cuncuna-ink">{EBOOK.title}</h3>
        <p className="text-body mx-auto mt-4">{EBOOK.subtitle}</p>
      </div>
    </div>
  );
}

/**
 * “Jugar, conectar y crecer” read inside the page as a real book (see Flipbook),
 * with an index and a “read it all” option (continuous text, comfortable on phones).
 */
export default function InteractiveBook() {
  const [readAll, setReadAll] = useState(false);
  const readAllButton = (
    <button type="button" onClick={() => setReadAll(true)} className="rounded-full px-5 py-3 text-sm font-semibold underline-offset-4 hover:underline">
      Leer todo de corrido
    </button>
  );

  if (readAll) {
    return (
      <div className="card-organic bg-white/80 px-5 py-10 shadow-soft sm:px-12" role="region" aria-label={`Libro: ${EBOOK.title}`}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-2xl font-bold text-cuncuna-ink sm:text-3xl">{EBOOK.title}</h3>
          <button type="button" onClick={() => setReadAll(false)} className="rounded-full bg-cuncuna-yellow px-5 py-2.5 text-sm font-semibold">
            📖 Volver al libro
          </button>
        </div>
        <div className="space-y-12">
          {EBOOK_PAGES.map((p) => (
            <article key={p.id} className={cn('rounded-[2rem] p-6 sm:p-10', BG[p.color])}>
              <PageHeader page={p} />
              <Blocks page={p} />
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <Flipbook
      label={`Libro: ${EBOOK.title}`}
      cover={<Cover />}
      pages={EBOOK_PAGES.map((p) => (
        <BookPage key={p.id} page={p} />
      ))}
      titles={EBOOK_PAGES.map((p) => p.title)}
      toolbar={readAllButton}
      closedExtra={readAllButton}
    />
  );
}
