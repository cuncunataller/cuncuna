import { useEffect, useState } from 'react';
import { SortableBoard, SortableItem, DragHandle } from './Sortable';
import Pagination from '../ui/Pagination';
import { confirmDelete } from '../../lib/alerts';
import { getVideoPoster, transformUrl } from '../../lib/cloudinary';
import { cn } from '../../lib/utils';

function AltInput({ item, onSave }) {
  const [value, setValue] = useState(item.alt || '');
  useEffect(() => setValue(item.alt || ''), [item.alt]);
  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => value !== (item.alt || '') && onSave(value)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      placeholder="Qué se ve en la foto (opcional)"
      aria-label="Qué se ve en la foto"
      maxLength={300}
      className="admin-input !py-1.5 !text-xs"
    />
  );
}

/**
 * Generic grid of uploaded media: drag & drop reorder, alt text,
 * move to another category and single / multiple delete.
 */
const PER_PAGE = 30;

export default function MediaGrid({ items, onReorder, onUpdate, onRemoveMany, moveTargets = [], currentCategory, featurable = false }) {
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('all');

  const filtered = items.filter((i) =>
    filter === 'image' ? i.resourceType === 'image' : filter === 'video' ? i.resourceType === 'video' : filter === 'featured' ? i.featured : true
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const start = (page - 1) * PER_PAGE;
  const pageItems = filtered.slice(start, start + PER_PAGE);
  const counts = {
    all: items.length,
    image: items.filter((i) => i.resourceType === 'image').length,
    video: items.filter((i) => i.resourceType === 'video').length,
    featured: items.filter((i) => i.featured).length,
  };
  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
  };

  // Stay on a valid page after deletions / moves.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    setSelected((s) => s.filter((id) => items.some((i) => i._id === id)));
  }, [items]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const pageIds = pageItems.map((i) => i._id);
  const pageSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));
  const allSelected = items.length > 0 && selected.length === items.length;

  // Featured items (hero): all of them rotate in the home, in gallery order.
  const featuredIds = items.filter((i) => i.featured).map((i) => i._id);

  const deleteOne = async (item) => {
    if (await confirmDelete({ title: '¿Eliminar este archivo?', text: 'Se borra de la web. No se puede deshacer.' })) {
      onRemoveMany([item._id]);
    }
  };
  const deleteSelected = async () => {
    if (
      await confirmDelete({
        title: `¿Eliminar ${selected.length} archivo(s)?`,
        text: 'Se borran de la web. No se puede deshacer.',
        confirmText: 'Sí, eliminar todos',
      })
    ) {
      onRemoveMany(selected);
      setSelected([]);
    }
  };

  if (!items.length) {
    return (
      <div className="rounded-[2rem] border-2 border-dashed border-cuncuna-gray/40 p-10 text-center text-cuncuna-gray-soft">
        Todavía no hay archivos en esta categoría. ¡Subí los primeros! 🌱
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={pageSelected}
            onChange={() =>
              setSelected((s) => (pageSelected ? s.filter((id) => !pageIds.includes(id)) : [...new Set([...s, ...pageIds])]))
            }
            className="h-4 w-4 accent-cuncuna-pink-deep"
          />
          Seleccionar esta página
        </label>
        {totalPages > 1 && (
          <button
            type="button"
            onClick={() => setSelected(allSelected ? [] : items.map((i) => i._id))}
            className="text-sm font-medium underline underline-offset-2"
          >
            {allSelected ? 'Quitar selección' : `Seleccionar todo (${items.length})`}
          </button>
        )}
        <div className="flex items-center gap-3">
          <p className="text-xs text-cuncuna-gray-soft">Arrastrá desde ⠿ para cambiar el orden de la web.</p>
          {selected.length > 0 && (
            <button type="button" onClick={deleteSelected} className="admin-btn-danger">
              Eliminar {selected.length}
            </button>
          )}
        </div>
      </div>

      {featurable && (
        <p className="mb-3 inline-flex rounded-2xl bg-cuncuna-yellow-light px-4 py-2 text-sm">
          {featuredIds.length === 0
            ? '⭐ Tocá la estrella de una foto o video para mostrarlo en el Inicio. Por ahora se muestra el logo.'
            : `⭐ ${featuredIds.length} marcado(s) para el Inicio${featuredIds.length > 1 ? ' · se van alternando en el orden de la galería' : ''}.`}
        </p>
      )}
      {counts.image > 0 && counts.video > 0 || featurable ? (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar">
          {[
            ['all', 'Todo'],
            ['image', 'Fotos'],
            ['video', 'Videos'],
            ...(featurable ? [['featured', '⭐ Marcadas para el Inicio']] : []),
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => changeFilter(value)}
              aria-pressed={filter === value}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
                filter === value ? 'border-cuncuna-pink-deep bg-cuncuna-pink' : 'border-cuncuna-gray/50 bg-white hover:border-cuncuna-gray-dark'
              )}
            >
              {label} ({counts[value]})
            </button>
          ))}
        </div>
      ) : null}
      <p className="mb-3 text-xs text-cuncuna-gray-soft">
        {filtered.length
          ? `Mostrando ${start + 1}–${Math.min(start + PER_PAGE, filtered.length)} de ${filtered.length}`
          : 'No hay archivos con este filtro.'}
      </p>
      <SortableBoard ids={pageIds} onMove={onReorder}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {pageItems.map((item, j) => (
            <SortableItem
              key={item._id}
              id={item._id}
              className={cn(
                'overflow-hidden rounded-3xl border-2 bg-white',
                selected.includes(item._id) ? 'border-cuncuna-pink-deep' : 'border-transparent'
              )}
            >
              {({ handleProps }) => (
                <>
                  <div className="relative aspect-square bg-cuncuna-cream-deep">
                    <img
                      src={
                        item.resourceType === 'video'
                          ? getVideoPoster(item.url, 400)
                          : transformUrl(item.url, { width: 400, height: 400 })
                      }
                      alt={item.alt || ''}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    {item.resourceType === 'video' && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-cuncuna-gray-dark/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                        VIDEO
                      </span>
                    )}
                    <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold">#{start + j + 1}</span>
                    <label className="absolute left-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow">
                      <input
                        type="checkbox"
                        checked={selected.includes(item._id)}
                        onChange={() => toggle(item._id)}
                        aria-label="Seleccionar"
                        className="h-4 w-4 accent-cuncuna-pink-deep"
                      />
                    </label>
                    <DragHandle handleProps={handleProps} className="absolute right-2 top-2" />
                    {featurable && item.featured && (
                      <span className="absolute left-2 top-12 rounded-full bg-cuncuna-yellow px-2 py-0.5 text-[10px] font-bold">
                        ⭐ INICIO {featuredIds.length > 1 ? `${featuredIds.indexOf(item._id) + 1}/${featuredIds.length}` : ''}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 p-3">
                    <AltInput item={item} onSave={(alt) => onUpdate(item._id, { alt })} />
                    <div className="flex flex-wrap items-center gap-2">
                      {moveTargets.length > 0 && (
                        <select
                          value={currentCategory}
                          onChange={(e) => onUpdate(item._id, { category: e.target.value })}
                          aria-label="Mover a otra categoría"
                          className="admin-input basis-full !py-1.5 !text-xs"
                        >
                          {moveTargets.map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.key === currentCategory ? `En: ${c.label}` : `Mover a ${c.label}`}
                            </option>
                          ))}
                        </select>
                      )}
                      {featurable && (
                        <button
                          type="button"
                          onClick={() => onUpdate(item._id, { featured: !item.featured })}
                          aria-pressed={!!item.featured}
                          aria-label={item.featured ? 'Quitar del Inicio' : 'Mostrar en el Inicio'}
                          title={item.featured ? 'Quitar del Inicio' : 'Mostrar en el Inicio'}
                          className={cn(
                            'flex h-8 shrink-0 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold transition-colors',
                            item.featured
                              ? 'border-cuncuna-yellow-deep bg-cuncuna-yellow-deep'
                              : 'border-cuncuna-gray/50 bg-white hover:border-cuncuna-yellow-deep hover:bg-cuncuna-yellow-light'
                          )}
                        >
                          <span className={item.featured ? '' : 'grayscale'} aria-hidden="true">⭐</span>
                          Inicio
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteOne(item)}
                        aria-label="Eliminar archivo"
                        className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cuncuna-pink-light text-cuncuna-pink-dark hover:bg-cuncuna-pink"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </>
              )}
            </SortableItem>
          ))}
        </ul>
      </SortableBoard>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} className="mt-8" label="Páginas de archivos" />
    </div>
  );
}
