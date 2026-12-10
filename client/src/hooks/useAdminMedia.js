import { useCallback, useEffect, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { mediaService } from '../services/media.service';
import { errorMessage, toastError, toastSuccess } from '../lib/alerts';

/** Admin CRUD state for one media category. */
export function useAdminMedia(category) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const list = await mediaService.list(category, { fresh: true });
      setItems(list);
    } catch (err) {
      toastError(errorMessage(err, 'No se pudo cargar la categoría'));
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    setLoading(true);
    reload();
  }, [reload]);

  const reorder = useCallback(
    async (activeId, overId) => {
      const oldIndex = items.findIndex((i) => i._id === activeId);
      const newIndex = items.findIndex((i) => i._id === overId);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
      const next = arrayMove(items, oldIndex, newIndex);
      setItems(next); // optimistic
      try {
        await mediaService.reorder(next.map((i) => i._id));
      } catch (err) {
        toastError(errorMessage(err, 'No se pudo guardar el orden'));
        reload();
      }
    },
    [items, reload]
  );

  const update = useCallback(
    async (id, patch, { silent = false } = {}) => {
      try {
        const item = await mediaService.update(id, patch);
        setItems((list) =>
          item.category !== category ? list.filter((i) => i._id !== id) : list.map((i) => (i._id === id ? item : i))
        );
        if (!silent) toastSuccess('Cambios guardados');
        return item;
      } catch (err) {
        toastError(errorMessage(err, 'No se pudo guardar'));
        return null;
      }
    },
    [category]
  );

  const removeMany = useCallback(
    async (ids) => {
      const results = await Promise.allSettled(ids.map((id) => mediaService.remove(id)));
      const failed = results.filter((r) => r.status === 'rejected').length;
      if (failed) toastError(`No se pudieron eliminar ${failed} archivo(s)`);
      else toastSuccess(ids.length > 1 ? `${ids.length} archivos eliminados` : 'Archivo eliminado');
      reload();
    },
    [reload]
  );

  return { items, loading, reload, reorder, update, removeMany, setItems };
}
