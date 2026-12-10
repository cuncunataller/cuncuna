import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Blob from './Blob';
import { useLogo } from '../../hooks/useMedia';
import { transformUrl } from '../../lib/cloudinary';
import { cn } from '../../lib/utils';

const TURN_MS = 850; // same as the .book-leaf animation in index.css
const EDGES = '3px 3px 0 -1px #FFFDF8, 4px 4px 0 -1px #E9DFD0, 7px 7px 0 -2px #FFFDF8, 8px 8px 0 -2px #E9DFD0, 0 26px 50px -26px rgba(74,74,74,0.4)';
const SHEET = 'relative h-full overflow-hidden rounded-l-sm rounded-r-[1.5rem]';
const COLORS = ['yellow', 'pink', 'blue'];
const BG = { yellow: 'bg-cuncuna-yellow-light', pink: 'bg-cuncuna-pink-light', blue: 'bg-cuncuna-blue-light' };
const logoSrc = (logo) =>
  logo && logo.format !== 'svg'
    ? logo.url.replace('/upload/', '/upload/e_trim/f_auto,q_auto,w_420,c_limit/')
    : logo?.url || '/images/logo-fallback.png';

function Spine() {
  return <span className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-7 bg-gradient-to-r from-black/[0.16] via-black/[0.05] to-transparent" aria-hidden="true" />;
}

/**
 * A resource pasted as a Canva link, shown as a book: closed, its cover (the first page of the
 * design); “Abrir el libro” turns the cover over the spine and, inside, the design is read
 * page by page in Canva's viewer.
 */
export default function CanvaBook({ resource, index = 0 }) {
  const logo = useLogo();
  const color = COLORS[(index + 1) % COLORS.length];
  const reduce = useReducedMotion();
  const { url, ratio } = resource.embed;
  const aspect = ratio || 512 / 800;
  // Own cover image if one was uploaded; otherwise a cover designed in the Cuncuna style.
  const coverSrc = resource.coverUrl ? transformUrl(resource.coverUrl, { width: 900, crop: 'limit' }) : null;
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState(null); // 'opening' | 'closing'

  useEffect(() => {
    if (!turn) return undefined;
    const t = setTimeout(() => {
      setOpen(turn === 'opening');
      setTurn(null);
    }, TURN_MS);
    return () => clearTimeout(t);
  }, [turn]);

  const toggle = () => {
    if (turn) return;
    if (reduce) setOpen((v) => !v);
    else setTurn(open ? 'closing' : 'opening');
  };

  const showViewer = open || turn;
  const cover = (
    <div className={SHEET} style={{ background: '#FFFDF8' }}>
      {coverSrc ? (
        <img src={coverSrc} alt={`Tapa de “${resource.title}”`} className="h-full w-full object-cover" />
      ) : (
        <div className={cn('relative flex h-full flex-col items-center justify-center overflow-hidden px-7 text-center', BG[color])}>
          <Blob shape={index + 1} color="yellow" className="absolute -left-14 -top-12 h-56 w-56" opacity={0.85} />
          <Blob shape={index + 4} color="pink" className="absolute -right-12 top-1/3 h-48 w-48" opacity={0.7} />
          <Blob shape={index + 6} color="blue" className="absolute -bottom-16 left-1/4 h-52 w-52" opacity={0.65} />
          <div className="relative z-[1]">
            <img src={logoSrc(logo)} alt="" className="mx-auto h-24 w-auto object-contain mix-blend-multiply" />
            <p className="eyebrow mt-5 justify-center">Para leer en familia</p>
            <p className="mt-2 text-[clamp(1.6rem,4vw,2.2rem)] font-bold leading-[1.1] tracking-tight text-cuncuna-ink">{resource.title}</p>
          </div>
        </div>
      )}
      <Spine />
    </div>
  );

  return (
    <article className="mx-auto max-w-3xl" aria-labelledby={`cbook-${resource._id}`}>
      <div className="mb-8 text-center">
        <p className="eyebrow mb-2 justify-center">📖 Para leer en familia</p>
        <h3 id={`cbook-${resource._id}`} className="text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold leading-tight tracking-tight">
          {resource.title}
        </h3>
        {resource.description && <p className="text-body mx-auto mt-3 max-w-xl">{resource.description}</p>}
      </div>

      <div className="mx-auto w-full max-w-[25rem] sm:max-w-[28rem]">
        <div className="grid [&>*]:col-start-1 [&>*]:row-start-1" style={{ perspective: '2400px' }}>
          {/* Inside the book: the design, page by page (Canva's viewer) */}
          {showViewer ? (
            <div className="relative" style={{ boxShadow: EDGES, borderRadius: '0.125rem 1.5rem 1.5rem 0.125rem', aspectRatio: aspect }}>
              <div className={cn(SHEET, 'bg-white')}>
                {/* Slightly larger than the page: hides the thin dark line Canva draws on the edges */}
                <iframe
                  src={url}
                  title={resource.title}
                  loading="lazy"
                  allow="fullscreen"
                  allowFullScreen
                  className="absolute -left-[3px] -top-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] max-w-none border-0"
                />
              </div>
            </div>
          ) : (
            <div className="relative" style={{ boxShadow: EDGES, borderRadius: '0.125rem 1.5rem 1.5rem 0.125rem', aspectRatio: aspect }}>
              {cover}
            </div>
          )}

          {/* The cover turning over the spine */}
          {turn && (
            <div
              className={cn('book-leaf pointer-events-none relative z-10', turn === 'opening' ? 'turn-forward' : 'turn-backward')}
              style={{ aspectRatio: aspect }}
              aria-hidden="true"
            >
              <div className="book-face relative h-full">
                {cover}
                <span className="book-shade pointer-events-none absolute inset-0 rounded-r-[1.5rem] bg-gradient-to-l from-black/20 via-black/5 to-transparent" />
              </div>
              <div className="book-face book-face-back absolute inset-0 rounded-l-[1.5rem] rounded-r-sm bg-cuncuna-pink-light" />
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex items-center gap-2 rounded-full bg-cuncuna-pink px-7 py-3.5 font-semibold shadow-bubble transition-colors hover:bg-cuncuna-pink-deep"
          >
            {open && turn !== 'closing' ? '📕 Cerrar el libro' : '📖 Abrir el libro'}
          </button>
          {open && !turn && <p className="text-xs text-cuncuna-gray-soft">Pasá las páginas con las flechas del libro</p>}
        </div>
      </div>

      {resource.tip && (
        <p className="mx-auto mt-8 max-w-xl rounded-[1.75rem] bg-cuncuna-yellow-light px-6 py-4 text-sm leading-relaxed">
          <strong>💡 Consejo:</strong> {resource.tip}
        </p>
      )}
    </article>
  );
}
