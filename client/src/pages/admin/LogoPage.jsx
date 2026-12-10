import { useState } from 'react';
import PageHeader from '../../components/admin/PageHeader';
import DropZone, { DropArea } from '../../components/admin/DropZone';
import ProgressBar from '../../components/admin/ProgressBar';
import { useAdminMedia } from '../../hooks/useAdminMedia';
import { FOLDERS, toMediaPayload, uploadSingle } from '../../services/upload.service';
import { mediaService } from '../../services/media.service';
import { alertError, confirmDelete, errorMessage, toastSuccess } from '../../lib/alerts';
import { MB } from './categories';

const MAX_SIZE = 20 * MB;
// Any image, plus design files that Cloudinary can turn into an image.
const DESIGN_EXT = /\.(pdf|ai|eps|psd|tif|tiff|heic|heif|avif|bmp|ico)$/i;
const ACCEPT = 'image/*,.pdf,.ai,.eps,.psd,.tif,.tiff,.heic,.heif,.avif,.bmp,.ico';
// Formats browsers can't show directly: deliver them converted to PNG.
const CONVERT_TO_PNG = ['pdf', 'ai', 'eps', 'psd', 'tif', 'tiff', 'heic', 'heif', 'bmp', 'ico'];

export default function LogoPage() {
  const { items, reload, removeMany, loading } = useAdminMedia('logo');
  const [progress, setProgress] = useState(null);
  const logo = items[0];

  const onFiles = async ([file]) => {
    if (!file.type.startsWith('image/') && !DESIGN_EXT.test(file.name)) {
      return alertError('Formato no reconocido', 'Subí una imagen (JPG, PNG, SVG, WebP…) o un archivo de diseño (PDF, AI, EPS, PSD).');
    }
    if (file.size > MAX_SIZE) return alertError('Archivo muy pesado', 'El logo puede pesar hasta 20 MB.');

    setProgress(0);
    try {
      const result = await uploadSingle(file, FOLDERS.logo, { resourceType: 'image', onProgress: setProgress });
      const payload = toMediaPayload(result, { category: 'logo', resourceType: 'image', alt: 'Cuncuna – Play & Music' });
      if (CONVERT_TO_PNG.includes(String(result.format).toLowerCase())) {
        payload.url = result.secure_url.replace(/\.[a-z0-9]+$/i, '.png');
        payload.format = 'png';
      }
      await mediaService.replaceLogo(payload);
      toastSuccess(logo ? 'Logo reemplazado' : 'Logo subido');
      reload();
    } catch (err) {
      alertError('No se pudo subir el logo', errorMessage(err));
    } finally {
      setProgress(null);
    }
  };

  const onDelete = async () => {
    if (await confirmDelete({ title: '¿Eliminar el logo?', text: 'La web mostrará el logo de respaldo.' })) removeMany([logo._id]);
  };

  return (
    <div>
      <PageHeader category="logo" count={items.length} />

      <DropZone accept={ACCEPT} multiple={false} onFiles={onFiles} disabled={progress !== null} label="Subir logo">
        {({ over }) => (
          <DropArea
            over={over}
            title={logo ? 'Arrastrá un logo nuevo para reemplazar el actual' : 'Arrastrá tu logo acá'}
            pickText="o hacé clic para elegirlo"
            subtitle="Cualquier imagen o archivo de diseño (JPG, PNG, SVG, WebP, PDF, AI, PSD…) · hasta 20 MB"
          />
        )}
      </DropZone>
      {progress !== null && <ProgressBar value={progress} className="mt-4" label="Subiendo logo" />}

      <section className="mt-10" aria-label="Logo actual">
        <h2 className="mb-4 text-lg font-bold">Logo actual</h2>
        {loading ? (
          <p className="text-sm text-cuncuna-gray-soft">Cargando…</p>
        ) : logo ? (
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex h-48 items-center justify-center rounded-[2rem] bg-white p-6">
                <img src={logo.url} alt="Logo sobre fondo claro" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex h-48 items-center justify-center rounded-[2rem] bg-cuncuna-gray-dark p-6">
                <img src={logo.url} alt="Logo sobre fondo oscuro" className="max-h-full max-w-full object-contain" />
              </div>
            </div>
            <button type="button" onClick={onDelete} className="admin-btn-danger mt-4">
              Eliminar logo
            </button>
          </div>
        ) : (
          <p className="rounded-[2rem] border-2 border-dashed border-cuncuna-gray/40 p-8 text-center text-sm text-cuncuna-gray-soft">
            Sin logo cargado: la web usa el logo de respaldo (public/images/logo-fallback.png).
          </p>
        )}
      </section>
    </div>
  );
}
