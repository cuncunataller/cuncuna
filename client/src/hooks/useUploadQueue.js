import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getSignature, runWithConcurrency, uploadToCloudinary } from '../services/upload.service';
import { errorMessage } from '../lib/alerts';
import { uid } from '../lib/utils';

/**
 * Bulk upload queue: previews, per-file + overall progress, 3 parallel uploads,
 * remove before upload and retry failed files. Files go straight to Cloudinary;
 * metadata is saved afterwards in a single `save(payloads)` call.
 *
 * @param {object} cfg
 * @param {string} cfg.folder               Cloudinary folder (cuncuna/…)
 * @param {(file:File)=>string|null} cfg.validate
 * @param {(file:File)=>string} cfg.uploadType  'image' | 'video' | 'raw' | 'auto'
 * @param {(item, result)=>object|Promise<object>} cfg.buildPayload
 * @param {(payloads:object[])=>Promise} cfg.save
 * @param {(file:File)=>object} [cfg.initialMeta]
 * @param {()=>void} [cfg.onDone]
 */
export function useUploadQueue({ folder, validate, uploadType, buildPayload, save, initialMeta, onDone, concurrency = 3 }) {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const update = useCallback((id, patch) => {
    setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }, []);

  // Revoke object URLs on unmount.
  useEffect(
    () => () => {
      itemsRef.current.forEach((it) => it.preview && URL.revokeObjectURL(it.preview));
    },
    []
  );

  const addFiles = useCallback(
    (files) => {
      const next = files.map((file) => {
        const error = validate(file);
        return {
          id: uid(),
          file,
          preview: URL.createObjectURL(file),
          status: error ? 'invalid' : 'pending', // pending | uploading | saving | done | error | invalid
          error,
          progress: 0,
          result: null,
          meta: initialMeta ? initialMeta(file) : {},
        };
      });
      setItems((list) => [...list, ...next]);
    },
    [validate, initialMeta]
  );

  const remove = useCallback((id) => {
    setItems((list) => {
      const item = list.find((it) => it.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return list.filter((it) => it.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    itemsRef.current.forEach((it) => it.preview && URL.revokeObjectURL(it.preview));
    setItems([]);
  }, []);

  const setMeta = useCallback((id, patch) => {
    setItems((list) => list.map((it) => (it.id === id ? { ...it, meta: { ...it.meta, ...patch } } : it)));
  }, []);

  /** Uploads every pending/failed item. */
  const start = useCallback(async () => {
    const targets = itemsRef.current.filter((it) => it.status === 'pending' || it.status === 'error');
    if (!targets.length || busy) return;
    setBusy(true);

    let signature;
    try {
      signature = await getSignature(folder);
    } catch (err) {
      targets.forEach((it) => update(it.id, { status: 'error', error: errorMessage(err, 'No se pudo firmar la subida') }));
      setBusy(false);
      return;
    }

    // Cloudinary signatures expire after 1 hour: refresh them on long uploads (big folders).
    const freshSignature = async () => {
      if (Date.now() / 1000 - signature.timestamp > 50 * 60) signature = await getSignature(folder);
      return signature;
    };

    const tasks = targets.map((it) => async () => {
      if (it.result) return it; // already in Cloudinary: only the save failed before
      update(it.id, { status: 'uploading', progress: 0, error: null });
      try {
        const result = await uploadToCloudinary(it.file, await freshSignature(), {
          resourceType: uploadType(it.file),
          onProgress: (p) => update(it.id, { progress: p }),
        });
        update(it.id, { status: 'saving', progress: 1, result });
        return { ...it, result };
      } catch (err) {
        update(it.id, { status: 'error', error: errorMessage(err, 'Falló la subida') });
        throw err;
      }
    });

    const settled = await runWithConcurrency(tasks, concurrency);
    const uploaded = settled.filter((s) => s.status === 'fulfilled').map((s) => s.value);

    if (uploaded.length) {
      try {
        const payloads = [];
        for (const it of uploaded) {
          const latest = itemsRef.current.find((x) => x.id === it.id) || it;
          payloads.push(await buildPayload({ ...latest, result: it.result }, it.result));
        }
        await save(payloads);
        uploaded.forEach((it) => update(it.id, { status: 'done' }));
        // Clean finished items after a moment.
        setTimeout(() => {
          setItems((list) => {
            list.filter((x) => x.status === 'done').forEach((x) => URL.revokeObjectURL(x.preview));
            return list.filter((x) => x.status !== 'done');
          });
        }, 2200);
        onDone?.();
      } catch (err) {
        uploaded.forEach((it) =>
          update(it.id, { status: 'error', error: `Se subió, pero no se pudo guardar: ${errorMessage(err)}` })
        );
      }
    }
    setBusy(false);
  }, [busy, folder, update, uploadType, concurrency, buildPayload, save, onDone]);

  const stats = useMemo(() => {
    const active = items.filter((it) => it.status !== 'invalid');
    const pending = items.filter((it) => it.status === 'pending' || it.status === 'error').length;
    const overall = active.length ? active.reduce((sum, it) => sum + (it.status === 'done' ? 1 : it.progress), 0) / active.length : 0;
    return { total: items.length, pending, overall, invalid: items.length - active.length };
  }, [items]);

  return { items, busy, stats, addFiles, remove, clear, setMeta, start };
}
