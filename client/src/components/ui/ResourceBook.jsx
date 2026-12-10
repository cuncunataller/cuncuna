import Flipbook from './Flipbook';
import { transformUrl } from '../../lib/cloudinary';

const pageImg = (p, i, eager) => (
  <img
    key={p.publicId || p.url}
    src={transformUrl(p.url, { width: 1000, crop: 'limit' })}
    alt={`Página ${i + 1}`}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    className="h-full w-full object-contain"
  />
);

/**
 * A resource uploaded from the admin as a book (its pages are images, e.g. exported from Canva).
 * The first page is the cover unless a separate cover was uploaded.
 */
export default function ResourceBook({ resource }) {
  const pages = resource.pages || [];
  if (!pages.length) return null;
  const first = pages[0];
  const aspect = first.width && first.height ? first.width / first.height : 512 / 800;
  const coverIsFirstPage = !resource.coverUrl;
  const cover = coverIsFirstPage
    ? pageImg(first, 0, true)
    : pageImg({ url: resource.coverUrl, publicId: resource.coverPublicId }, 0, true);
  const inside = coverIsFirstPage ? pages.slice(1) : pages;

  return (
    <article className="mx-auto max-w-3xl" aria-labelledby={`book-${resource._id}`}>
      <div className="mb-8 text-center">
        <p className="eyebrow mb-2 justify-center">📖 Para leer en familia</p>
        <h3 id={`book-${resource._id}`} className="text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold leading-tight tracking-tight">
          {resource.title}
        </h3>
        {resource.description && <p className="text-body mx-auto mt-3 max-w-xl">{resource.description}</p>}
      </div>

      {inside.length ? (
        <Flipbook label={`Libro: ${resource.title}`} cover={cover} pages={inside.map((p, i) => pageImg(p, i + 1))} aspect={aspect} />
      ) : (
        // A single page: just show it.
        <div className="mx-auto max-w-sm overflow-hidden rounded-[1.5rem] bg-white shadow-soft" style={{ aspectRatio: aspect }}>
          {cover}
        </div>
      )}

      {resource.tip && (
        <p className="mx-auto mt-8 max-w-xl rounded-[1.75rem] bg-cuncuna-yellow-light px-6 py-4 text-sm leading-relaxed">
          <strong>💡 Consejo:</strong> {resource.tip}
        </p>
      )}
    </article>
  );
}
