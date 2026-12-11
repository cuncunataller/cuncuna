import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Blob from './Blob';
import WhatsAppButton from './WhatsAppButton';
import { CloseIcon } from './Icons';
import { useLogo } from '../../hooks/useMedia';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { transformUrl } from '../../lib/cloudinary';
import Flipbook from './Flipbook';
import StoryBook from './StoryBook';
import { cn } from '../../lib/utils';

const LOAD_TIMEOUT_MS = 10000;
const A4 = 1 / 1.414;

const logoSrc = (logo) =>
  logo && logo.format !== 'svg'
    ? logo.url.replace('/upload/', '/upload/e_trim/f_auto,q_auto,w_160,c_limit/')
    : logo?.url || '/images/logo-fallback.png';

/** One page of a material (image exported from its design). */
function BookImage({ page, index, eager }) {
  return (
    <img
      src={transformUrl(page.url, { width: 1100, crop: 'limit' })}
      alt={`Página ${index + 1}`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="h-full w-full object-contain"
    />
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/**
 * Full-screen viewer for a Canva material, with the look of the book: cream background with faint
 * watercolor blobs and the material on a white “sheet” resting on the table.
 * The sheet keeps the exact shape of the design (no dark bars) and always fits the screen.
 *
 * Props: material ({ title, embedUrl, ratio }), onClose, returnFocusTo (element to focus on close).
 */
export default function MaterialViewer({ material, onClose, returnFocusTo }) {
  const logo = useLogo();
  const dialogRef = useRef(null);
  const sheetRef = useRef(null);
  const closeRef = useRef(null);
  // With its pages as images, the material is read as a book of the website (no Canva viewer).
  const pages = material.pages || [];
  const hasPages = pages.length > 0;
  // Best: the material rebuilt as a book of the website (texts + design of Cuncuna).
  const book = material.book;
  const spread = useMediaQuery('(min-width: 1024px)');
  const [status, setStatus] = useState(book || hasPages ? 'ready' : 'loading'); // loading | ready | error
  const [attempt, setAttempt] = useState(0);
  const ratio = material.ratio || A4;
  // Very low screens (a phone held horizontally): the sheet can't fit whole at a readable size,
  // so it takes a comfortable width and the viewer scrolls vertically.
  const short = useMediaQuery('(max-height: 520px)');
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled;

  const close = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    onClose();
  }, [onClose]);

  // Lock the page behind, focus the close button, give the focus back when closing.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      returnFocusTo?.focus?.();
    };
  }, [returnFocusTo]);

  // Escape closes; Tab stays inside the dialog.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close]);

  // If Canva doesn't answer in 10 s, a friendly message with “Reintentar”.
  useEffect(() => {
    if (status !== 'loading') return undefined;
    const t = setTimeout(() => setStatus('error'), LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [status, attempt]);

  const retry = () => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  };

  const fullscreen = () => sheetRef.current?.requestFullscreen?.().catch(() => {});

  // Closes when tapping outside the sheet (on the background, not on the header/footer controls).
  const onBackdrop = (e) => {
    if (e.target === e.currentTarget) close();
  };

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="material-viewer-title"
      className="material-viewer fixed inset-0 z-[80] flex h-[100dvh] flex-col overflow-hidden bg-cuncuna-cream/95 backdrop-blur-md"
    >
      {/* Very faint watercolor blobs in the corners */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <Blob shape={2} color="yellow" className="absolute -left-24 -top-24 h-72 w-72" opacity={0.35} />
        <Blob shape={5} color="pink" className="absolute -right-24 top-1/3 h-72 w-72" opacity={0.25} />
        <Blob shape={7} color="blue" className="absolute -bottom-28 left-1/4 h-80 w-80" opacity={0.3} />
      </div>

      {/* Header (fixed at the top) */}
      <header className="relative z-[1] flex shrink-0 items-center gap-3 px-3 pb-2 pt-3 sm:px-6 sm:pt-4">
        <img src={logoSrc(logo)} alt="Cuncuna" className="h-9 w-auto shrink-0 object-contain mix-blend-multiply sm:h-11" />
        <h2 id="material-viewer-title" className="min-w-0 flex-1 truncate text-base font-bold sm:text-xl">
          {material.title}
        </h2>
        {canFullscreen && (
          <button
            type="button"
            onClick={fullscreen}
            className="hidden shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-bubble transition hover:bg-cuncuna-blue sm:inline-flex"
          >
            ⛶ Pantalla completa
          </button>
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Cerrar el material"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cuncuna-pink text-cuncuna-gray-dark shadow-bubble transition hover:bg-cuncuna-pink-deep active:scale-95"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </header>

      {/* The sheet: always the exact shape of the design, as big as it fits (max 90% of the height) */}
      <div
        className={cn(
          'relative z-[1] flex min-h-0 flex-1 justify-center px-3 py-2',
          short || book ? 'items-start overflow-y-auto overscroll-contain' : 'items-center'
        )}
        style={{ containerType: 'size' }}
        onClick={onBackdrop}
      >
        {book ? (
          // The material as a book of the website: the cover opens by itself, then page by page.
          <div ref={sheetRef} className="sheet-in fs-cream my-auto w-full py-2" style={{ width: 'min(100cqw, 64rem)' }}>
            <StoryBook book={book} autoOpen stickyControls />
          </div>
        ) : hasPages ? (
          // The material as an open book: same page-turn, arrows and dots as “Jugar, conectar y crecer”.
          <div
            ref={sheetRef}
            className="sheet-in fs-cream w-full"
            style={{
              width: short ? 'min(100cqw, 34rem)' : `min(100cqw, calc((100cqh - 9.5rem) * ${ratio * (spread ? 2 : 1)}))`,
            }}
          >
            <Flipbook
              startOpen
              label={`Material: ${material.title}`}
              aspect={ratio}
              cover={<BookImage page={pages[0]} index={0} eager />}
              pages={pages.map((p, i) => (
                <BookImage key={p.url} page={p} index={i} eager={i < 3} />
              ))}
            />
          </div>
        ) : (
        <div
          ref={sheetRef}
          className="sheet-in relative rounded-[1.5rem] bg-white p-1.5 shadow-soft sm:rounded-[1.75rem] sm:p-2"
          style={{
            width: short ? 'min(100cqw, 30rem)' : `min(100cqw, calc((100cqh - 1rem) * ${ratio} + 1rem), calc(90dvh * ${ratio}))`,
          }}
        >
          <div className="relative w-full overflow-hidden rounded-[1.1rem] bg-white sm:rounded-[1.3rem]" style={{ aspectRatio: ratio }}>
            {status !== 'error' && (
              <iframe
                key={attempt}
                src={material.embedUrl}
                title={material.title}
                loading="lazy"
                allow="fullscreen"
                allowFullScreen
                onLoad={() => setStatus('ready')}
                // Slightly larger than the sheet: hides the thin dark line Canva draws on its edges.
                className="absolute -left-[3px] -top-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] max-w-none border-0"
              />
            )}

            {/* Skeleton while it loads */}
            {status === 'loading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-cuncuna-cream" role="status">
                <div className="absolute inset-4 animate-pulse rounded-[1rem] bg-white/70" aria-hidden="true" />
                <span className="relative animate-bounce text-4xl text-cuncuna-pink-deep" aria-hidden="true">
                  ♪
                </span>
                <span className="relative text-sm font-semibold text-cuncuna-gray-soft">Abriendo el material…</span>
              </div>
            )}

            {status === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-cuncuna-cream px-6 text-center" role="alert">
                <span className="text-4xl" aria-hidden="true">
                  🎵
                </span>
                <p className="font-semibold">No pudimos cargar el material. Probá de nuevo en unos segundos.</p>
                <button
                  type="button"
                  onClick={retry}
                  className="rounded-full bg-cuncuna-pink px-6 py-3 font-semibold shadow-bubble transition hover:bg-cuncuna-pink-deep active:scale-95"
                >
                  Reintentar
                </button>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Footer */}
      <footer
        className={cn(
          'relative z-[1] flex shrink-0 items-center justify-center gap-2 px-3 pb-3 pt-1 text-center sm:gap-5 sm:pb-4',
          short ? 'flex-row pb-2' : 'flex-col sm:flex-row'
        )}
      >
        <p className={cn('text-xs text-cuncuna-gray-soft sm:text-sm', (short || hasPages || book) && 'hidden', (hasPages || book) && 'lg:block')}>
          {book || hasPages ? 'Pasá las páginas con las flechas o deslizando' : 'Desplazate para recorrer el material'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="hidden text-sm font-medium sm:inline">¿Querés más ideas para jugar en casa?</span>
          <WhatsAppButton messageKey="resources" size="sm">
            Escribinos
          </WhatsAppButton>
        </div>
      </footer>
    </div>,
    document.body
  );
}
