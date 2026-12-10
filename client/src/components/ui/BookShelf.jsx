import Blob from './Blob';
import { useLogo } from '../../hooks/useMedia';
import { transformUrl } from '../../lib/cloudinary';
import { EBOOK } from '../../data/ebook';
import { cn } from '../../lib/utils';

const COLORS = ['yellow', 'pink', 'blue'];
const BG = { yellow: 'bg-cuncuna-yellow-light', pink: 'bg-cuncuna-pink-light', blue: 'bg-cuncuna-blue-light' };
const logoSrc = (logo) =>
  logo && logo.format !== 'svg'
    ? logo.url.replace('/upload/', '/upload/e_trim/f_auto,q_auto,w_240,c_limit/')
    : logo?.url || '/images/logo-fallback.png';

/** Image for a book's cover, if it has one (uploaded cover or first page). */
export function bookCoverImage(r) {
  if (r.coverUrl) return r.coverUrl;
  if (r.type === 'book') return r.pages?.[0]?.url || null;
  return null;
}

export const bookTitle = (r) => (r.type === 'ebook' ? EBOOK.title : r.title);

/** Small book cover: own image, or one designed in the Cuncuna style (logo + title). */
function MiniCover({ resource, index }) {
  const logo = useLogo();
  const img = bookCoverImage(resource);
  const color = COLORS[index % COLORS.length];
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-l-sm rounded-r-[1rem]">
      {img ? (
        <img src={transformUrl(img, { width: 360, crop: 'limit' })} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className={cn('relative flex h-full flex-col items-center justify-center overflow-hidden px-3 text-center', BG[color])}>
          <Blob shape={index + 1} color="yellow" className="absolute -left-8 -top-8 h-28 w-28" opacity={0.85} />
          <Blob shape={index + 4} color="pink" className="absolute -right-8 top-1/3 h-24 w-24" opacity={0.7} />
          <Blob shape={index + 6} color="blue" className="absolute -bottom-10 left-1/4 h-28 w-28" opacity={0.6} />
          <img src={logoSrc(logo)} alt="" className="relative z-[1] h-12 w-auto object-contain mix-blend-multiply" />
          <p className="relative z-[1] mt-3 text-sm font-bold leading-tight text-cuncuna-ink sm:text-base">{bookTitle(resource)}</p>
        </div>
      )}
      {/* Spine shadow */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/[0.18] to-transparent" aria-hidden="true" />
    </div>
  );
}

/**
 * Shelf with every book: the one being read is marked, the others can be opened.
 * Ends with a “Próximamente” card: more books are coming.
 */
export default function BookShelf({ books, currentId, onSelect }) {
  return (
    <div className="mt-16">
      <h3 className="text-center text-xl font-bold sm:text-2xl">Más libros para leer en familia 📚</h3>
      <p className="mx-auto mt-2 max-w-md text-center text-sm text-cuncuna-gray-soft">Tocá una tapa para abrir ese libro.</p>
      <ul className="mt-8 flex snap-x gap-5 overflow-x-auto px-1 pb-4 sm:justify-center [scrollbar-width:thin]">
        {books.map((b, i) => {
          const current = b._id === currentId;
          return (
            <li key={b._id} className="w-32 shrink-0 snap-start sm:w-36">
              <button
                type="button"
                onClick={() => onSelect(b._id)}
                aria-current={current ? 'true' : undefined}
                aria-label={current ? `${bookTitle(b)} (leyendo ahora)` : `Abrir el libro ${bookTitle(b)}`}
                className={cn(
                  'group block w-full text-left transition-transform duration-300',
                  current ? '' : 'hover:-translate-y-1.5'
                )}
              >
                <span
                  className={cn('block rounded-r-[1rem] shadow-soft transition-shadow', current && 'outline outline-4 outline-offset-4 outline-cuncuna-pink-deep')}
                  style={{ boxShadow: '3px 3px 0 -1px #FFFDF8, 4px 4px 0 -1px #E9DFD0, 0 18px 30px -18px rgba(74,74,74,0.45)' }}
                >
                  <MiniCover resource={b} index={i} />
                </span>
                <span className="mt-3 block text-sm font-semibold leading-tight">{bookTitle(b)}</span>
                <span className={cn('mt-1 block text-xs font-semibold', current ? 'text-cuncuna-pink-dark' : 'text-cuncuna-gray-soft')}>
                  {current ? '📖 Leyendo ahora' : 'Tocá para abrir'}
                </span>
              </button>
            </li>
          );
        })}

        {/* More books are on the way */}
        <li className="w-32 shrink-0 snap-start sm:w-36" aria-label="Próximamente, nuevos libros">
          <div className="flex aspect-[2/3] w-full flex-col items-center justify-center rounded-l-sm rounded-r-[1rem] border-2 border-dashed border-cuncuna-gray/50 bg-white/60 px-3 text-center">
            <span className="text-3xl" aria-hidden="true">✨</span>
            <span className="mt-2 text-sm font-bold">Próximamente</span>
            <span className="mt-1 text-xs text-cuncuna-gray-soft">Estamos preparando nuevos libros 💛</span>
          </div>
        </li>
      </ul>
    </div>
  );
}
