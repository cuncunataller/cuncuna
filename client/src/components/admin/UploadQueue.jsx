import ProgressBar from './ProgressBar';
import { fileKind } from '../../pages/admin/categories';
import { cn, formatBytes } from '../../lib/utils';

const STATUS_LABEL = {
  pending: 'Listo para subir',
  uploading: 'Subiendo…',
  saving: 'Guardando…',
  done: '¡Subido!',
  error: 'Error',
  invalid: 'No válido',
};

function Preview({ item }) {
  const kind = fileKind(item.file);
  if (kind === 'image') return <img src={item.preview} alt="" className="h-full w-full object-cover" />;
  // Videos show an icon (cheap) — a folder may bring dozens of them.
  return (
    <span className="flex h-full w-full items-center justify-center text-3xl" aria-hidden="true">
      {kind === 'video' ? '🎬' : kind === 'audio' ? '🎵' : '📄'}
    </span>
  );
}

/**
 * Renders a queue from useUploadQueue. `renderExtra(item)` lets a category add
 * fields per file (e.g. composition title / composers).
 */
export default function UploadQueue({ queue, renderExtra, layout = 'grid', uploadLabel = 'Subir' }) {
  const { items, busy, stats, remove, clear, start } = queue;
  if (!items.length) return null;

  return (
    <div className="mt-6 rounded-[2rem] bg-white p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">
          {stats.total} archivo{stats.total !== 1 && 's'} en la cola
          {stats.invalid > 0 && <span className="text-cuncuna-pink-dark"> · {stats.invalid} no válido(s)</span>}
        </p>
        <div className="flex gap-2">
          <button type="button" className="admin-btn-ghost" onClick={clear} disabled={busy}>
            Vaciar
          </button>
          <button type="button" className="admin-btn-primary" onClick={start} disabled={busy || stats.pending === 0}>
            {busy ? 'Subiendo…' : `${uploadLabel} ${stats.pending || ''}`.trim()}
          </button>
        </div>
      </div>

      <ProgressBar value={stats.overall} className="mt-4" label="Progreso general" />

      <ul className={cn('mt-5 gap-4', layout === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'flex flex-col')}>
        {items.map((item) => {
          const failed = item.status === 'error' || item.status === 'invalid';
          return (
            <li
              key={item.id}
              className={cn(
                'relative overflow-hidden rounded-3xl border bg-cuncuna-cream',
                failed ? 'border-cuncuna-pink-dark' : 'border-transparent',
                layout === 'list' && 'p-4'
              )}
            >
              <div className={cn(layout === 'list' ? 'flex gap-4' : '')}>
                <div className={cn('overflow-hidden bg-cuncuna-cream-deep', layout === 'list' ? 'h-20 w-20 shrink-0 rounded-2xl' : 'aspect-square')}>
                  <Preview item={item} />
                </div>
                <div className={cn('min-w-0 flex-1', layout === 'grid' && 'p-3')}>
                  <p className="truncate text-xs font-semibold" title={item.file.name}>
                    {item.file.name}
                  </p>
                  <p className="text-[11px] text-cuncuna-gray-soft">{formatBytes(item.file.size)}</p>
                  <p className={cn('mt-1 text-[11px] font-semibold', failed ? 'text-cuncuna-pink-dark' : 'text-cuncuna-gray-soft')}>
                    {item.error || STATUS_LABEL[item.status]}
                  </p>
                  <ProgressBar
                    value={item.status === 'done' ? 1 : item.progress}
                    tone={failed ? 'red' : item.status === 'done' ? 'green' : 'pink'}
                    className="mt-2"
                    label={`Progreso de ${item.file.name}`}
                  />
                  {layout === 'list' && renderExtra && item.status !== 'invalid' && (
                    <div className="mt-4">{renderExtra(item)}</div>
                  )}
                </div>
              </div>

              <div className={cn('flex gap-1', layout === 'grid' ? 'absolute right-2 top-2' : 'mt-3 justify-end')}>
                {item.status === 'error' && (
                  <button type="button" onClick={start} disabled={busy} className="rounded-full bg-white px-3 py-1 text-xs font-semibold shadow">
                    Reintentar
                  </button>
                )}
                {['pending', 'error', 'invalid'].includes(item.status) && (
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    disabled={busy && item.status !== 'invalid'}
                    aria-label={`Quitar ${item.file.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-bold shadow"
                  >
                    ×
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
