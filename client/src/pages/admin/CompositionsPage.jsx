import { useState } from 'react';
import PageHeader from '../../components/admin/PageHeader';
import DropZone from '../../components/admin/DropZone';
import MiniPlayer from '../../components/admin/MiniPlayer';
import Modal from '../../components/admin/Modal';
import CreationForm, { KIND_LABELS } from '../../components/admin/CreationForm';
import { SortableBoard, SortableItem, DragHandle } from '../../components/admin/Sortable';
import { useAdminMedia } from '../../hooks/useAdminMedia';
import { FOLDERS, uploadSingle, webImageUrl } from '../../services/upload.service';
import { mediaService } from '../../services/media.service';
import { confirmDelete, errorMessage, toastError, toastSuccess } from '../../lib/alerts';
import { transformUrl } from '../../lib/cloudinary';
import { youTubeId, youTubeThumb } from '../../lib/youtube';
import { cn, formatDuration } from '../../lib/utils';
import { getMember, useTeam } from '../../store/teamStore';
import { IMAGE_ACCEPT, validateImage } from './categories';

const authorsOf = (item) => (item.composers || []).map((s) => getMember(s)?.name).filter(Boolean).join(' y ');

/** Cover square: drop or click an image and it's uploaded and saved right away. */
function CoverDrop({ item, onSaved }) {
  const [progress, setProgress] = useState(null);
  const ytThumb = item.resourceType === 'youtube' ? youTubeThumb(youTubeId(item.url), 'mqdefault') : null;
  const src = item.coverUrl ? transformUrl(item.coverUrl, { width: 200, height: 200 }) : ytThumb;

  const onFiles = async ([file]) => {
    const error = validateImage(file);
    if (error) return toastError(error);
    setProgress(0);
    try {
      const res = await uploadSingle(file, FOLDERS.compositions, { resourceType: 'image', onProgress: setProgress });
      const updated = await mediaService.update(item._id, { coverUrl: webImageUrl(res), coverPublicId: res.public_id });
      toastSuccess('Portada guardada');
      onSaved(updated);
    } catch (err) {
      toastError(errorMessage(err, 'No se pudo subir la portada'));
    } finally {
      setProgress(null);
    }
    return null;
  };

  return (
    <DropZone accept={IMAGE_ACCEPT} multiple={false} onFiles={onFiles} disabled={progress !== null} label={`Portada de ${item.title || 'la obra'}`}>
      {({ over }) => (
        <div
          className={cn(
            'relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center transition-colors',
            over ? 'border-cuncuna-pink-deep bg-cuncuna-pink-light' : src ? 'border-transparent' : 'border-cuncuna-gray/50 bg-cuncuna-cream'
          )}
          title="Arrastrá o hacé clic para cambiar la portada"
        >
          {src ? (
            <img src={src} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="px-1 text-[10px] font-semibold leading-tight text-cuncuna-gray-soft">
              🖼️
              <br />
              Subir portada
            </span>
          )}
          {progress !== null && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-bold">{Math.round(progress * 100)}%</span>
          )}
        </div>
      )}
    </DropZone>
  );
}

export default function CompositionsPage() {
  const media = useAdminMedia('compositions');
  useTeam({ admin: true });
  const [form, setForm] = useState(null); // null | {} (new) | { item } (edit)

  const replaceItem = (updated) => media.setItems((list) => list.map((x) => (x._id === updated._id ? updated : x)));

  const remove = async (item) => {
    if (
      await confirmDelete({
        title: `¿Eliminar “${item.title || 'esta obra'}”?`,
        text: item.resourceType === 'youtube' ? 'Se quita de la web (el video sigue en YouTube).' : 'Se borran el audio y su portada. No se puede deshacer.',
      })
    ) {
      media.removeMany([item._id]);
    }
  };

  return (
    <div>
      <PageHeader category="compositions" count={media.items.length} countLabel="obra">
        <div className="mt-5">
          <button type="button" className="admin-btn-primary !px-6 !py-3 text-base" onClick={() => setForm({})}>
            ＋ Agregar canción o cuento musicalizado
          </button>
        </div>
      </PageHeader>

      <section aria-label="Lista en la web">
        <h2 className="mb-1 text-lg font-bold">Lo que se ve en la web</h2>
        <p className="mb-4 text-sm text-cuncuna-gray-soft">Arrastrá desde ⠿ para cambiar el orden. Tocá la portada para cambiarla.</p>
        {media.loading ? (
          <p className="text-sm text-cuncuna-gray-soft">Cargando…</p>
        ) : !media.items.length ? (
          <div className="rounded-[2rem] border-2 border-dashed border-cuncuna-gray/40 p-10 text-center">
            <p className="text-sm text-cuncuna-gray-soft">Todavía no hay canciones ni cuentos: la sección no se muestra en la web.</p>
            <button type="button" className="admin-btn-primary mt-4" onClick={() => setForm({})}>
              ＋ Agregar el primero
            </button>
          </div>
        ) : (
          <SortableBoard ids={media.items.map((i) => i._id)} onMove={media.reorder} layout="list">
            <ol className="space-y-3">
              {media.items.map((item, i) => {
                const isYouTube = item.resourceType === 'youtube';
                const authors = authorsOf(item);
                return (
                  <SortableItem key={item._id} id={item._id} className="rounded-3xl bg-white p-4">
                    {({ handleProps }) => (
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        <div className="flex items-center gap-3">
                          <DragHandle handleProps={handleProps} />
                          <span className="w-6 text-center text-sm font-bold text-cuncuna-gray-soft">{i + 1}</span>
                          <CoverDrop item={item} onSaved={replaceItem} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap gap-1.5">
                            <span className="rounded-full bg-cuncuna-yellow px-2.5 py-0.5 text-[11px] font-bold">
                              {item.kind === 'story' ? '📖' : '🎵'} {KIND_LABELS[item.kind || 'song']}
                            </span>
                            <span className="rounded-full bg-cuncuna-blue-light px-2.5 py-0.5 text-[11px] font-bold">
                              {isYouTube ? '▶️ YouTube' : `🎧 Audio · ${formatDuration(item.duration)}`}
                            </span>
                          </div>
                          <p className="mt-2 truncate font-semibold">{item.title || 'Sin título'}</p>
                          <p className="truncate text-xs text-cuncuna-gray-soft">
                            {authors ? `Por ${authors}` : 'Sin autora asignada'}
                            {item.credits ? ` · ${item.credits}` : ''}
                          </p>
                          {item.description && <p className="mt-1 line-clamp-2 text-xs text-cuncuna-gray-dark/75">{item.description}</p>}
                          <div className="mt-3">
                            {isYouTube ? (
                              <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline">
                                Ver en YouTube ↗
                              </a>
                            ) : (
                              <MiniPlayer src={item.url} label={item.title} />
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2 sm:flex-col">
                          <button type="button" className="admin-btn-ghost" onClick={() => setForm({ item })}>
                            Editar
                          </button>
                          <button type="button" className="admin-btn-ghost !text-cuncuna-pink-dark" onClick={() => remove(item)}>
                            Eliminar
                          </button>
                        </div>
                      </div>
                    )}
                  </SortableItem>
                );
              })}
            </ol>
          </SortableBoard>
        )}
      </section>

      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.item ? 'Editar canción o cuento' : 'Nueva canción o cuento musicalizado'}
        width="max-w-2xl"
      >
        {form && (
          <CreationForm
            key={form.item?._id || 'new'}
            item={form.item}
            onCancel={() => setForm(null)}
            onSaved={() => {
              setForm(null);
              media.reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
