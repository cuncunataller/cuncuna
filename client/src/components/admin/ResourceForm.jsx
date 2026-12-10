import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import DropZone, { DropArea } from './DropZone';
import CoverInput from './CoverInput';
import ProgressBar from './ProgressBar';
import BookPagesInput from './BookPagesInput';
import { FOLDERS, getSignature, runWithConcurrency, uploadSingle, uploadToCloudinary, webImageUrl } from '../../services/upload.service';
import { resourcesService } from '../../services/media.service';
import { alertError, errorMessage, toastSuccess } from '../../lib/alerts';
import { cn, formatBytes, uid } from '../../lib/utils';
import { LIMITS, fileKind } from '../../pages/admin/categories';

function isCanvaEditLink(url = '') {
  return /canva\.(com|link)/i.test(url) && /\/edit(\/|\?|#|$)/i.test(url);
}

const schema = z
  .object({
    title: z.string().trim().min(1, 'El título es obligatorio').max(200),
    description: z.string().trim().min(1, 'La descripción es obligatoria').max(2000),
    tip: z.string().trim().max(1000).optional().or(z.literal('')),
    type: z.enum(['book', 'link', 'file']),
    url: z.string().trim().optional(),
    viewUrl: z.string().trim().optional().or(z.literal('')),
    visible: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const CANVA_EDIT = 'Ese es un enlace de edición de Canva: las familias no lo pueden abrir. En Canva usá Compartir → “Enlace público de solo lectura”.';
    if (data.viewUrl) {
      if (!/^https:\/\//i.test(data.viewUrl)) ctx.addIssue({ code: 'custom', path: ['viewUrl'], message: 'El enlace debe empezar con https://' });
      else if (isCanvaEditLink(data.viewUrl)) ctx.addIssue({ code: 'custom', path: ['viewUrl'], message: CANVA_EDIT });
    }
    if (data.type !== 'link') return;
    if (data.url && isCanvaEditLink(data.url)) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: CANVA_EDIT });
      return;
    }
    if (!data.url) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: 'Pegá el enlace del recurso' });
    } else if (!/^https:\/\//i.test(data.url)) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: 'El enlace debe empezar con https://' });
    } else {
      try {
        new URL(data.url);
      } catch {
        ctx.addIssue({ code: 'custom', path: ['url'], message: 'El enlace no es válido' });
      }
    }
  });

const FILE_ACCEPT = '.pdf,.epub,application/pdf,image/*,audio/*';

/** Cloudinary resource_type for each kind of resource file. */
function uploadTypeFor(file) {
  const kind = fileKind(file);
  if (kind === 'pdf' || kind === 'image') return 'image'; // PDFs as "image" → previews & fl_attachment
  if (kind === 'audio') return 'video';
  return 'raw';
}

export default function ResourceForm({ resource, onSaved, onCancel }) {
  const editing = !!resource;
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [cover, setCover] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [progress, setProgress] = useState(null);
  const [pages, setPages] = useState(() => (resource?.pages || []).map((p) => ({ ...p, key: uid() })));
  const [pagesError, setPagesError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: resource?.title || '',
      description: resource?.description || '',
      tip: resource?.tip || '',
      type: resource?.type || 'link',
      url: resource?.type === 'link' ? resource.url : '',
      viewUrl: resource?.viewUrl || '',
      visible: resource?.visible ?? true,
    },
  });

  const type = watch('type');
  const url = watch('url');
  const visible = watch('visible');
  const hasCurrentFile = editing && resource.type === 'file' && resource.filePublicId;

  const pickFile = ([f]) => {
    setFileError('');
    if (f.size > LIMITS.resource) return setFileError('El archivo supera 20 MB');
    return setFile(f);
  };

  const onSubmit = async (data) => {
    if (data.type === 'file' && !file && !hasCurrentFile) return setFileError('Elegí el archivo del recurso');
    if (data.type === 'book' && !pages.length) return setPagesError('Agregá las páginas del libro');

    try {
      const payload = {
        title: data.title,
        description: data.description,
        tip: data.tip || '',
        type: data.type,
        visible: data.visible,
      };

      if (data.type === 'book') {
        // Upload the new pages (3 at a time) and keep the order chosen.
        const fresh = pages.filter((p) => p.file);
        let done = 0;
        let signature = null;
        if (fresh.length) {
          setProgress(0);
          signature = await getSignature(FOLDERS.resources);
        }
        const uploaded = {};
        const settled = await runWithConcurrency(
          fresh.map((p) => async () => {
            const res = await uploadToCloudinary(p.file, signature, { resourceType: 'image' });
            uploaded[p.key] = { url: webImageUrl(res), publicId: res.public_id, width: res.width || null, height: res.height || null };
            done += 1;
            setProgress(done / fresh.length);
          }),
          3
        );
        if (settled.some((x) => x.status === 'rejected')) throw new Error('No se pudieron subir algunas páginas. Probá de nuevo.');
        payload.pages = pages.map((p) => (p.file ? uploaded[p.key] : { url: p.url, publicId: p.publicId, width: p.width || null, height: p.height || null }));
        payload.url = '';
      } else if (data.type === 'link') {
        payload.url = data.url;
      } else if (file) {
        setProgress(0);
        const res = await uploadSingle(file, FOLDERS.resources, { resourceType: uploadTypeFor(file), onProgress: setProgress });
        Object.assign(payload, {
          url: res.secure_url,
          filePublicId: res.public_id,
          fileResourceType: res.resource_type,
          fileFormat: res.format || file.name.split('.').pop()?.toLowerCase() || null,
        });
      } else {
        payload.url = resource.url; // keep the current file
      }
      // Optional online version (e.g. Canva with videos) — only for files.
      payload.viewUrl = data.type === 'file' ? data.viewUrl || null : null;

      if (cover) {
        const res = await uploadSingle(cover, FOLDERS.resources, { resourceType: 'image' });
        Object.assign(payload, { coverUrl: webImageUrl(res), coverPublicId: res.public_id });
      } else if (removeCover) {
        Object.assign(payload, { coverUrl: null, coverPublicId: null });
      }

      const saved = editing ? await resourcesService.update(resource._id, payload) : await resourcesService.create(payload);
      toastSuccess(editing ? 'Recurso actualizado' : 'Recurso creado');
      onSaved(saved);
    } catch (err) {
      alertError('No se pudo guardar el recurso', errorMessage(err));
    } finally {
      setProgress(null);
    }
  };

  const fieldError = (name) => errors[name] && <p className="mt-1 text-xs font-medium text-cuncuna-pink-dark">{errors[name].message}</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="flex gap-3 rounded-2xl bg-cuncuna-blue-light px-4 py-3 text-sm" role="note">
        <span className="text-2xl" aria-hidden="true">📖</span>
        <p>
          Si pegás un <strong>enlace de Canva</strong>, en la web se va a ver <strong>como un libro</strong>, igual que
          “Jugar, conectar y crecer” en <strong>Recursos para familias</strong>: con una tapa con su título (o la imagen de
          portada que subas abajo) y, al tocar “Abrir el libro”, las páginas para ir pasando. En Canva usá <strong>Compartir → Enlace público de solo
          lectura</strong> y pegalo acá.
        </p>
      </div>
      <div>
        <label className="admin-label" htmlFor="res-title">
          Título *
        </label>
        <input id="res-title" className="admin-input" {...register('title')} />
        {fieldError('title')}
      </div>

      <div>
        <label className="admin-label" htmlFor="res-desc">
          Descripción *
        </label>
        <textarea id="res-desc" rows={4} className="admin-input" {...register('description')} />
        {fieldError('description')}
      </div>

      <div>
        <label className="admin-label" htmlFor="res-tip">
          Consejo destacado (opcional)
        </label>
        <textarea id="res-tip" rows={3} className="admin-input" placeholder="Se muestra como recuadro en la tarjeta" {...register('tip')} />
        {fieldError('tip')}
      </div>

      <fieldset>
        <legend className="admin-label">Tipo</legend>
        <div className="flex flex-col gap-2 sm:flex-row">
          {[
            // "Libro" (pages uploaded as images) stays available only for resources that already use it.
            ...(resource?.type === 'book' ? [{ value: 'book', label: '📖 Libro', hint: 'Páginas subidas como imágenes' }] : []),
            { value: 'link', label: '🔗 Enlace', hint: 'Canva (se ve como libro), YouTube, Drive…' },
            { value: 'file', label: '📄 Archivo', hint: 'PDF, libro digital, imagen o audio' },
          ].map((opt) => (
            <label
              key={opt.value}
              className={cn(
                'flex-1 cursor-pointer rounded-2xl border-2 bg-white px-4 py-3 text-sm',
                type === opt.value ? 'border-cuncuna-pink-deep' : 'border-transparent'
              )}
            >
              <input type="radio" value={opt.value} className="sr-only" {...register('type')} />
              <span className="block font-semibold">{opt.label}</span>
              <span className="block text-xs text-cuncuna-gray-soft">{opt.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {type === 'book' ? (
        <BookPagesInput
          value={pages}
          onChange={(v) => {
            setPages(v);
            setPagesError('');
          }}
          error={pagesError}
        />
      ) : type === 'link' ? (
        <div>
          <label className="admin-label" htmlFor="res-url">
            Enlace *
          </label>
          <input id="res-url" type="url" inputMode="url" placeholder="https://" className="admin-input" {...register('url')} />
          {fieldError('url')}
          {!errors.url && /canva\.(com|link)/i.test(url || '') && !isCanvaEditLink(url) && (
            <p className="mt-2 rounded-xl bg-cuncuna-blue-light px-3 py-2 text-xs" role="status">
              📖 Es de Canva: en la web se va a ver como un <strong>libro</strong>. La tapa lleva su título (o la portada que subas) y, al
              abrirlo, se pasan las páginas.
            </p>
          )}
          {isCanvaEditLink(url) && (
            <p className="mt-2 rounded-xl bg-cuncuna-yellow-light px-3 py-2 text-xs" role="status">
              ⚠️ Parece un enlace de <strong>edición</strong> de Canva. Las familias no van a poder abrirlo. Usá “Compartir → Ver solo
              (enlace de vista)” en Canva y pegá ese enlace.
            </p>
          )}
        </div>
      ) : (
        <div>
          <p className="admin-label">Archivo *</p>
          <DropZone accept={FILE_ACCEPT} multiple={false} onFiles={pickFile} label="Elegir archivo del recurso">
            {({ over }) =>
              file ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm">
                  <span className="truncate font-semibold">📄 {file.name}</span>
                  <span className="shrink-0 text-xs text-cuncuna-gray-soft">{formatBytes(file.size)} · clic para cambiar</span>
                </div>
              ) : (
                <DropArea
                  over={over}
                  title={hasCurrentFile ? 'Arrastrá un archivo nuevo para reemplazarlo' : 'Arrastrá el archivo del recurso'}
                  subtitle="PDF, libro digital, imagen o audio · hasta 20 MB"
                />
              )
            }
          </DropZone>
          {hasCurrentFile && !file && (
            <p className="mt-2 text-xs text-cuncuna-gray-soft">
              Archivo actual:{' '}
              <a href={resource.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                {resource.fileFormat?.toUpperCase() || 'ver'}
              </a>
            </p>
          )}
          {fileError && <p className="mt-1 text-xs font-medium text-cuncuna-pink-dark">{fileError}</p>}

          <div className="mt-5">
            <label className="admin-label" htmlFor="res-view-url">
              Enlace para ver online, con videos (opcional)
            </label>
            <input
              id="res-view-url"
              type="url"
              inputMode="url"
              placeholder="https://www.canva.com/design/…/view"
              className="admin-input"
              {...register('viewUrl')}
            />
            {fieldError('viewUrl')}
            {!errors.viewUrl && (
              <p className="mt-1 text-xs text-cuncuna-gray-soft">
                Si el PDF tiene videos, pegá acá el <strong>enlace público de solo lectura</strong> de Canva (Compartir → Más → Enlace público de solo lectura). En la web aparece el botón “Ver con videos”.
              </p>
            )}
          </div>
        </div>
      )}

      <CoverInput
        value={cover}
        onChange={(f) => {
          setCover(f);
          if (f) setRemoveCover(false);
        }}
        currentUrl={removeCover ? null : resource?.coverUrl}
        onRemoveCurrent={resource?.coverUrl ? () => setRemoveCover(true) : undefined}
      />

      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
        <span>
          <span className="block text-sm font-semibold">Visible en la web</span>
          <span className="block text-xs text-cuncuna-gray-soft">Ocultalo sin borrarlo cuando quieras</span>
        </span>
        <input type="checkbox" className="peer sr-only" {...register('visible')} />
        <span
          aria-hidden="true"
          className={cn(
            'relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-cuncuna-pink/50',
            visible ? 'bg-whatsapp' : 'bg-cuncuna-gray/50'
          )}
          onClick={(e) => {
            e.preventDefault();
            setValue('visible', !visible);
          }}
        >
          <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', visible ? 'left-6' : 'left-1')} />
        </span>
      </label>

      {progress !== null && <ProgressBar value={progress} label={type === 'book' ? 'Subiendo páginas' : 'Subiendo archivo'} />}

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="admin-btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="admin-btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear recurso'}
        </button>
      </div>
    </form>
  );
}
