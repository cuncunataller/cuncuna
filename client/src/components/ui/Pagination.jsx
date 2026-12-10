import { ChevronIcon } from './Icons';
import { cn } from '../../lib/utils';

/** [1, '…', 4, 5, 6, '…', 12] */
function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (page >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

/** Accessible pagination: Anterior · 1 2 3 … · Siguiente */
export default function Pagination({ page, totalPages, onChange, className, label = 'Paginación' }) {
  if (totalPages <= 1) return null;
  const btn =
    'flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav aria-label={label} className={cn('flex flex-wrap items-center justify-center gap-1.5', className)}>
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={cn(btn, 'gap-1 bg-white hover:bg-cuncuna-yellow-light')}
        aria-label="Página anterior"
      >
        <ChevronIcon direction="left" className="h-4 w-4" />
        <span className="hidden sm:inline">Anterior</span>
      </button>

      {pageList(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-cuncuna-gray-soft" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            aria-label={`Página ${p}`}
            className={cn(btn, p === page ? 'bg-cuncuna-pink text-cuncuna-gray-dark' : 'bg-white hover:bg-cuncuna-yellow-light')}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={cn(btn, 'gap-1 bg-white hover:bg-cuncuna-yellow-light')}
        aria-label="Página siguiente"
      >
        <span className="hidden sm:inline">Siguiente</span>
        <ChevronIcon className="h-4 w-4" />
      </button>
    </nav>
  );
}
