import { useCallback, useEffect, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import PageHeader from '../../components/admin/PageHeader';
import Modal from '../../components/admin/Modal';
import ResourceForm from '../../components/admin/ResourceForm';
import { SortableBoard, SortableItem, DragHandle } from '../../components/admin/Sortable';
import { resourcesService } from '../../services/media.service';
import { confirmDelete, errorMessage, toastError, toastSuccess } from '../../lib/alerts';
import { getResourceCover, transformUrl } from '../../lib/cloudinary';
import { cn } from '../../lib/utils';

export default function ResourcesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null); // null | { resource?: object }

  const reload = useCallback(async () => {
    try {
      setItems(await resourcesService.listAll());
    } catch (err) {
      toastError(errorMessage(err, 'No se pudieron cargar los recursos'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const move = async (activeId, overId) => {
    const next = arrayMove(
      items,
      items.findIndex((i) => i._id === activeId),
      items.findIndex((i) => i._id === overId)
    );
    setItems(next);
    try {
      await resourcesService.reorder(next.map((i) => i._id));
    } catch (err) {
      toastError(errorMessage(err, 'No se pudo guardar el orden'));
      reload();
    }
  };

  const toggleVisible = async (r) => {
    try {
      const updated = await resourcesService.update(r._id, { visible: !r.visible });
      setItems((list) => list.map((x) => (x._id === r._id ? updated : x)));
      toastSuccess(updated.visible ? 'Recurso publicado' : 'Recurso oculto');
    } catch (err) {
      toastError(errorMessage(err));
    }
  };

  const remove = async (r) => {
    const hasFiles = r.filePublicId || r.coverPublicId;
    if (
      await confirmDelete({
        title: `¿Eliminar “${r.title}”?`,
        text: hasFiles ? 'También se borran su archivo y su portada. No se puede deshacer.' : 'Esta acción no se puede deshacer.',
      })
    ) {
      try {
        await resourcesService.remove(r._id);
        toastSuccess('Recurso eliminado');
        reload();
      } catch (err) {
        toastError(errorMessage(err));
      }
    }
  };

  const visibleCount = items.filter((r) => r.visible).length;

  return (
    <div>
      <PageHeader category="resources" count={items.length} countLabel="recurso">
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="admin-btn-primary !px-6 !py-3" onClick={() => setForm({})}>
            ＋ Nuevo recurso
          </button>
          <span className="text-sm text-cuncuna-gray-soft">
            {visibleCount} visible(s) · {items.length - visibleCount} oculto(s)
          </span>
        </div>
      </PageHeader>

      {loading ? (
        <p className="text-sm text-cuncuna-gray-soft">Cargando…</p>
      ) : !items.length ? (
        <p className="rounded-[2rem] border-2 border-dashed border-cuncuna-gray/40 p-8 text-center text-sm text-cuncuna-gray-soft">
          Todavía no agregaste recursos. Tocá “＋ Nuevo recurso” para sumar el primero.
        </p>
      ) : (
        <SortableBoard ids={items.map((i) => i._id)} onMove={move}>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((r) => (
              <SortableItem key={r._id} id={r._id} className={cn('overflow-hidden rounded-[2rem] bg-white', !r.visible && 'opacity-60')}>
                {({ handleProps }) => (
                  <div className="flex h-full flex-col">
                    <div className="relative aspect-[16/9] bg-cuncuna-yellow-light">
                      {getResourceCover(r) ? (
                        <img src={transformUrl(getResourceCover(r), { width: 600, height: 340, gravity: 'north' })} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-4xl">{r.type === 'file' ? '📄' : r.type === 'book' || r.type === 'ebook' || r.embed?.url ? '📖' : '🔗'}</span>
                      )}
                      <DragHandle handleProps={handleProps} className="absolute right-3 top-3" />
                      <span
                        className={cn(
                          'absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold',
                          r.visible ? 'bg-whatsapp text-white' : 'bg-cuncuna-gray-dark text-white'
                        )}
                      >
                        {r.visible ? 'Visible' : 'Oculto'}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-semibold">{r.title}</h3>
                      <p className="mt-1 line-clamp-3 text-sm text-cuncuna-gray-soft">{r.description}</p>
                      {r.tip && <p className="mt-2 text-xs font-semibold text-cuncuna-pink-dark">💡 Tiene consejo destacado</p>}
                      {r.type === 'ebook' ? (
                        <p className="mt-2 text-xs font-semibold">📖 Libro de la web (ya viene armado). Podés ocultarlo o cambiarlo de lugar.</p>
                      ) : r.embed?.url ? (
                        <p className="mt-2 text-xs font-semibold">📖 Enlace de Canva: se ve como libro en la web</p>
                      ) : r.type === 'book' ? (
                        <p className="mt-2 text-xs font-semibold">📖 Libro de {r.pages?.length || 0} página(s)</p>
                      ) : (
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-2 truncate text-xs underline">
                          {r.type === 'file' ? `Archivo ${r.fileFormat?.toUpperCase() || ''}` : 'Abrir enlace'}
                        </a>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2 pt-1">
                        {r.type !== 'ebook' && (
                          <button type="button" className="admin-btn-ghost" onClick={() => setForm({ resource: r })}>
                            Editar
                          </button>
                        )}
                        <button type="button" className="admin-btn-ghost" onClick={() => toggleVisible(r)}>
                          {r.visible ? 'Ocultar' : 'Publicar'}
                        </button>
                        {r.type !== 'ebook' && (
                          <button type="button" className="admin-btn-ghost !text-cuncuna-pink-dark" onClick={() => remove(r)}>
                            Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </SortableItem>
            ))}
          </ul>
        </SortableBoard>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.resource ? 'Editar recurso' : 'Nuevo recurso'}>
        {form && (
          <ResourceForm
            key={form.resource?._id || 'new'}
            resource={form.resource}
            onCancel={() => setForm(null)}
            onSaved={() => {
              setForm(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
