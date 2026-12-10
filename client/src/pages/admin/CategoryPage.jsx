import { useCallback } from 'react';
import PageHeader from '../../components/admin/PageHeader';
import DropZone, { DropArea } from '../../components/admin/DropZone';
import UploadQueue from '../../components/admin/UploadQueue';
import MediaGrid from '../../components/admin/MediaGrid';
import { useAdminMedia } from '../../hooks/useAdminMedia';
import { useUploadQueue } from '../../hooks/useUploadQueue';
import { FOLDERS, toMediaPayload } from '../../services/upload.service';
import { mediaService } from '../../services/media.service';
import { toastSuccess, alertInfo } from '../../lib/alerts';
import { IMAGE_ACCEPT, MOVABLE_CATEGORIES, fileKind, getCategory, validateImage, validateImageOrVideo } from './categories';

const SAVE_BATCH = 100; // the API accepts up to 100 items per request

/** Generic category screen (hero, process, gallery): bulk upload (files or whole folders) + sortable grid. */
export default function CategoryPage({ category, embedded = false }) {
  const media = useAdminMedia(category);
  const imagesOnly = !!getCategory(category)?.imagesOnly; // e.g. "Grupo": photos only

  const queue = useUploadQueue({
    folder: FOLDERS[category],
    validate: imagesOnly ? validateImage : validateImageOrVideo,
    uploadType: (file) => (fileKind(file) === 'video' ? 'video' : 'image'),
    buildPayload: useCallback((item, result) => toMediaPayload(result, { category, resourceType: fileKind(item.file) }), [category]),
    save: useCallback(async (payloads) => {
      for (let i = 0; i < payloads.length; i += SAVE_BATCH) {
        await mediaService.create(payloads.slice(i, i + SAVE_BATCH));
      }
      toastSuccess(`${payloads.length} archivo(s) subido(s)`);
    }, []),
    onDone: media.reload,
  });

  const onFiles = (files, { skipped = 0 } = {}) => {
    queue.addFiles(files);
    if (skipped > 0) {
      alertInfo(
        `Se agregaron ${files.length} archivo(s)`,
        `Se ignoraron ${skipped} archivo(s) que no son ${imagesOnly ? 'fotos' : 'fotos ni videos'}.`
      );
    }
  };

  const cat = getCategory(category);
  const Wrapper = embedded ? 'section' : 'div';
  return (
    <Wrapper
      {...(embedded
        ? { id: category, 'aria-labelledby': `${category}-title`, className: 'mb-14 rounded-[2rem] border-2 border-cuncuna-pink/50 bg-white/60 p-5 sm:p-7' }
        : {})}
    >
      {embedded ? (
        <div className="mb-5">
          <h2 id={`${category}-title`} className="flex flex-wrap items-center gap-2 text-xl font-bold">
            <span aria-hidden="true">{cat?.icon}</span> Foto del grupo
            <span className="rounded-full bg-cuncuna-yellow px-3 py-0.5 text-xs font-bold">{media.items.length} foto(s)</span>
          </h2>
          <p className="mt-1 text-sm text-cuncuna-gray-soft">{cat?.section}</p>
          {cat?.hint && <p className="mt-3 inline-block rounded-2xl bg-cuncuna-blue-light px-4 py-2 text-sm">💡 {cat.hint}</p>}
        </div>
      ) : (
        <PageHeader category={category} count={media.items.length} />
      )}

      <section aria-label="Subir archivos">
        <DropZone accept={imagesOnly ? IMAGE_ACCEPT : `${IMAGE_ACCEPT},video/*`} folders onFiles={onFiles} label={imagesOnly ? 'Subir fotos' : 'Subir imágenes o videos'}>
          {({ over, open, openFolder, scanning }) => (
            <DropArea
              over={over}
              scanning={scanning}
              title={imagesOnly ? 'Arrastrá fotos (de a una, varias o una carpeta entera)' : 'Arrastrá fotos y videos (de a uno, varios o una carpeta entera)'}
              subtitle={imagesOnly ? 'Hasta 10 MB cada una' : 'Imágenes hasta 10 MB · videos hasta 100 MB'}
              onPickFolder={openFolder}
              onPickFiles={open}
              pickFilesLabel={imagesOnly ? '🖼️ Elegir fotos' : undefined}
            />
          )}
        </DropZone>
        <UploadQueue queue={queue} />
      </section>

      <section className={embedded ? 'mt-8' : 'mt-12'} aria-label="Archivos subidos">
        <h3 className="mb-4 text-lg font-bold">Lo que ya está en la web</h3>
        {media.loading ? (
          <p className="text-sm text-cuncuna-gray-soft">Cargando…</p>
        ) : (
          <MediaGrid
            items={media.items}
            currentCategory={category}
            featurable={category === 'gallery'}
            moveTargets={MOVABLE_CATEGORIES}
            onReorder={media.reorder}
            onUpdate={media.update}
            onRemoveMany={media.removeMany}
          />
        )}
      </section>
    </Wrapper>
  );
}
