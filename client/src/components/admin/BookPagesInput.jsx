import { useEffect } from 'react';
import DropZone, { DropArea } from './DropZone';
import { transformUrl } from '../../lib/cloudinary';
import { uid } from '../../lib/utils';
import { IMAGE_ACCEPT, validateImage } from '../../pages/admin/categories';
import { alertError } from '../../lib/alerts';

// Natural order by file name: "2.png" before "10.png" (Canva downloads pages as 1.png, 2.png…).
const byName = (a, b) => a.name.localeCompare(b.name, 'es', { numeric: true, sensitivity: 'base' });

/**
 * Pages of a book resource, in reading order.
 * value: [{ key, url?, publicId?, width?, height?, file?, preview? }]  (saved pages have url, new ones have file)
 */
export default function BookPagesInput({ value, onChange, error }) {
  // Free the local previews when leaving.
  useEffect(
    () => () => value.forEach((p) => p.preview && URL.revokeObjectURL(p.preview)),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const add = (files) => {
    const ok = [];
    const bad = [];
    [...files].sort(byName).forEach((f) => (validateImage(f) ? bad.push(f.name) : ok.push(f)));
    if (bad.length) alertError('Algunos archivos no se agregaron', `Solo fotos o imágenes de hasta 10 MB: ${bad.join(', ')}`);
    onChange([...value, ...ok.map((file) => ({ key: uid(), file, preview: URL.createObjectURL(file) }))]);
  };
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i) => {
    const p = value[i];
    if (p.preview) URL.revokeObjectURL(p.preview);
    onChange(value.filter((_, k) => k !== i));
  };

  return (
    <div>
      <p className="admin-label">Páginas del libro *</p>
      <DropZone accept={IMAGE_ACCEPT} folders onFiles={add} label="Agregar páginas del libro">
        {({ over, open, openFolder }) => (
          <DropArea
            over={over}
            title="Arrastrá las páginas (todas juntas o la carpeta entera)"
            subtitle="Se ordenan solas por el nombre del archivo: 1, 2, 3…"
            onPickFiles={open}
            onPickFolder={openFolder}
            pickFilesLabel="🖼️ Elegir páginas"
          />
        )}
      </DropZone>
      <p className="mt-2 rounded-xl bg-cuncuna-blue-light px-3 py-2 text-xs">
        💡 Desde Canva: <strong>Compartir → Descargar</strong>, elegí <strong>PNG</strong> o <strong>JPG</strong> y{' '}
        <strong>todas las páginas</strong>. Se descarga una carpeta: arrastrala acá.
      </p>
      {error && <p className="mt-1 text-xs font-medium text-cuncuna-pink-dark">{error}</p>}

      {value.length > 0 && (
        <ol className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {value.map((p, i) => (
            <li key={p.key} className="rounded-2xl bg-white p-2 text-center shadow-sm">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-cuncuna-cream">
                <img
                  src={p.preview || transformUrl(p.url, { width: 240, crop: 'limit' })}
                  alt={`Página ${i + 1}`}
                  className="h-full w-full object-contain"
                />
                <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-2 text-xs font-bold">{i + 1}</span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Mover la página ${i + 1} antes`} className="rounded-full px-2 py-1 text-sm disabled:opacity-30">
                  ←
                </button>
                <button type="button" onClick={() => remove(i)} aria-label={`Quitar la página ${i + 1}`} className="rounded-full bg-cuncuna-pink-light px-2 py-1 text-xs">
                  🗑
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === value.length - 1}
                  aria-label={`Mover la página ${i + 1} después`}
                  className="rounded-full px-2 py-1 text-sm disabled:opacity-30"
                >
                  →
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
