import { useEffect, useState } from 'react';
import DropZone from './DropZone';
import { transformUrl } from '../../lib/cloudinary';
import { alertError } from '../../lib/alerts';
import { IMAGE_ACCEPT, validateImage } from '../../pages/admin/categories';

/**
 * Optional cover image picker. `value` is a File (new) or null;
 * `currentUrl` is the existing cover (edit mode). `onRemoveCurrent` clears it.
 */
export default function CoverInput({ value, onChange, currentUrl, onRemoveCurrent, label = 'Imagen de portada (opcional)' }) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!value) return setPreview(null);
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const src = preview || (currentUrl ? transformUrl(currentUrl, { width: 200, height: 200 }) : null);

  return (
    <div>
      <p className="admin-label">{label}</p>
      <div className="flex items-center gap-3">
        <DropZone
          accept={IMAGE_ACCEPT}
          multiple={false}
          label={label}
          onFiles={([f]) => {
            const err = validateImage(f);
            if (err) return alertError('Portada no válida', err);
            return onChange(f);
          }}
        >
          {({ over }) => (
            <div
              className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed ${
                over ? 'border-cuncuna-pink-deep bg-cuncuna-pink-light' : 'border-cuncuna-gray/50 bg-white'
              }`}
            >
              {src ? <img src={src} alt="Portada" className="h-full w-full object-cover" /> : <span className="text-2xl">🖼️</span>}
            </div>
          )}
        </DropZone>
        <div className="flex flex-col gap-1 text-xs">
          <span className="text-cuncuna-gray-soft">{src ? 'Clic para cambiar' : 'Sin portada: se usa un blob de color'}</span>
          {value && (
            <button type="button" className="text-left font-semibold text-cuncuna-pink-dark" onClick={() => onChange(null)}>
              Descartar nueva
            </button>
          )}
          {!value && currentUrl && onRemoveCurrent && (
            <button type="button" className="text-left font-semibold text-cuncuna-pink-dark" onClick={onRemoveCurrent}>
              Quitar portada
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
