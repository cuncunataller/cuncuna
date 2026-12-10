import { useCallback, useEffect, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import PageHeader from '../../components/admin/PageHeader';
import Modal from '../../components/admin/Modal';
import { SortableBoard, SortableItem, DragHandle } from '../../components/admin/Sortable';
import { locationsService } from '../../services/media.service';
import { alertError, confirmDelete, errorMessage, toastError, toastSuccess } from '../../lib/alerts';
import { cn } from '../../lib/utils';

const COLORS = [
  { value: 'yellow', label: 'Amarillo', cls: 'bg-cuncuna-yellow' },
  { value: 'pink', label: 'Rosa', cls: 'bg-cuncuna-pink' },
  { value: 'blue', label: 'Celeste', cls: 'bg-cuncuna-blue' },
];

function LocationForm({ item, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: item?.name || '',
    address: item?.address || '',
    mapsUrl: item?.mapsUrl || '',
    ages: item?.ages ?? '6 meses a 4 años',
    schedule: (item?.schedule || []).join('\n'),
    inscriptionContact: item?.inscriptionContact || '',
    inscriptionPhone: item?.inscriptionPhone || '',
    color: item?.color || 'yellow',
    visible: item?.visible ?? true,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Poné el nombre de la sede';
    if (form.mapsUrl && !/^https:\/\//i.test(form.mapsUrl.trim())) e.mapsUrl = 'El enlace debe empezar con https://';
    const phoneDigits = form.inscriptionPhone.replace(/\D/g, '');
    if (form.inscriptionPhone.trim() && phoneDigits.length < 10)
      e.inscriptionPhone = 'Revisá el número: escribilo completo, con código de país y de área (ej. +54 9 381 699-5946)';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        address: form.address.trim(),
        mapsUrl: form.mapsUrl.trim(),
        ages: form.ages.trim(),
        schedule: form.schedule
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        inscriptionContact: form.inscriptionContact.trim(),
        inscriptionPhone: form.inscriptionPhone.trim(),
        inscriptionWhatsapp: form.inscriptionPhone.replace(/\D/g, ''),
        color: form.color,
        visible: form.visible,
      };
      const saved = item ? await locationsService.update(item._id, payload) : await locationsService.create(payload);
      toastSuccess(item ? 'Sede actualizada' : 'Sede agregada');
      onSaved(saved);
    } catch (err) {
      alertError('No se pudo guardar', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const err = (k) => errors[k] && <p className="mt-1 text-xs font-medium text-cuncuna-pink-dark">{errors[k]}</p>;

  return (
    <div className="space-y-5">
      <div>
        <label className="admin-label" htmlFor="loc-name">
          Nombre de la sede *
        </label>
        <input id="loc-name" className="admin-input" value={form.name} onChange={set('name')} placeholder="Ej. Libro de Oro – Yerba Buena" />
        {err('name')}
      </div>
      <div>
        <label className="admin-label" htmlFor="loc-address">
          Dirección
        </label>
        <input id="loc-address" className="admin-input" value={form.address} onChange={set('address')} placeholder="Ej. Av. Aconquija 1234, Yerba Buena" />
      </div>
      <div>
        <label className="admin-label" htmlFor="loc-maps">
          Enlace de Google Maps (opcional)
        </label>
        <input id="loc-maps" type="url" className="admin-input" value={form.mapsUrl} onChange={set('mapsUrl')} placeholder="https://maps.app.goo.gl/…" />
        {err('mapsUrl')}
        <p className="mt-1 text-xs text-cuncuna-gray-soft">En Google Maps: buscá el lugar → Compartir → Copiar vínculo. Si lo dejás vacío, no aparece el botón “Ver mapa”.</p>
      </div>
      <div>
        <label className="admin-label" htmlFor="loc-ages">
          Edades
        </label>
        <input id="loc-ages" className="admin-input" value={form.ages} onChange={set('ages')} placeholder="Ej. 6 meses a 4 años" />
      </div>
      <div>
        <label className="admin-label" htmlFor="loc-schedule">
          Días y horarios (uno por renglón, opcional)
        </label>
        <textarea
          id="loc-schedule"
          rows={3}
          className="admin-input"
          value={form.schedule}
          onChange={set('schedule')}
          placeholder={'Martes · 17:00 h\nJueves · 10:00 h'}
        />
        <p className="mt-1 text-xs text-cuncuna-gray-soft">Si lo dejás vacío, la web dice “Días y horarios variables: consultanos”.</p>
      </div>
      <fieldset className="space-y-4 rounded-2xl bg-white p-4">
        <legend className="px-1 text-sm font-bold">💬 Inscripciones de esta sede</legend>
        <p className="text-xs text-cuncuna-gray-soft">
          Las inscripciones las gestiona cada espacio. El botón “Quiero inscribirme” de esta sede abre el WhatsApp de este número. Si
          lo dejás vacío, usa el WhatsApp de Cuncuna.
        </p>
        <div>
          <label className="admin-label" htmlFor="loc-ins-contact">
            Quién gestiona las inscripciones
          </label>
          <input
            id="loc-ins-contact"
            className="admin-input"
            value={form.inscriptionContact}
            onChange={set('inscriptionContact')}
            placeholder="Ej. Bloom Eventos"
          />
        </div>
        <div>
          <label className="admin-label" htmlFor="loc-ins-phone">
            Su WhatsApp
          </label>
          <input
            id="loc-ins-phone"
            type="tel"
            inputMode="tel"
            className="admin-input"
            value={form.inscriptionPhone}
            onChange={set('inscriptionPhone')}
            placeholder="Ej. +54 9 381 699-5946"
          />
          {err('inscriptionPhone')}
        </div>
      </fieldset>
      <div>
        <p className="admin-label">Color de la tarjeta</p>
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setForm((f) => ({ ...f, color: c.value }))}
              aria-pressed={form.color === c.value}
              className={cn(
                'flex items-center gap-2 rounded-full border-2 bg-white px-3 py-1.5 text-sm',
                form.color === c.value ? 'border-cuncuna-gray-dark' : 'border-transparent'
              )}
            >
              <span className={cn('h-4 w-4 rounded-full', c.cls)} aria-hidden="true" />
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
        <span className="text-sm font-semibold">Visible en la web</span>
        <input
          type="checkbox"
          checked={form.visible}
          onChange={(e) => setForm((f) => ({ ...f, visible: e.target.checked }))}
          className="h-5 w-5 accent-cuncuna-pink-deep"
        />
      </label>
      <div className="flex justify-end gap-2 border-t border-cuncuna-gray/20 pt-5">
        <button type="button" className="admin-btn-ghost" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="button" className="admin-btn-primary !px-6" onClick={save} disabled={saving}>
          {saving ? 'Guardando…' : item ? 'Guardar cambios' : 'Agregar sede'}
        </button>
      </div>
    </div>
  );
}

export default function LocationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);

  const reload = useCallback(async () => {
    try {
      setItems(await locationsService.listAll());
    } catch (err) {
      toastError(errorMessage(err, 'No se pudieron cargar las sedes'));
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
      await locationsService.reorder(next.map((i) => i._id));
    } catch (err) {
      toastError(errorMessage(err));
      reload();
    }
  };

  const remove = async (item) => {
    if (await confirmDelete({ title: `¿Eliminar “${item.name}”?`, text: 'Deja de aparecer en Inscripciones.' })) {
      try {
        await locationsService.remove(item._id);
        toastSuccess('Sede eliminada');
        reload();
      } catch (err) {
        toastError(errorMessage(err));
      }
    }
  };

  return (
    <div>
      <PageHeader category="locations" count={items.length} countLabel="sede">
        <div className="mt-5">
          <button type="button" className="admin-btn-primary !px-6 !py-3 text-base" onClick={() => setForm({})}>
            ＋ Agregar sede
          </button>
        </div>
      </PageHeader>

      {loading ? (
        <p className="text-sm text-cuncuna-gray-soft">Cargando…</p>
      ) : !items.length ? (
        <p className="rounded-[2rem] border-2 border-dashed border-cuncuna-gray/40 p-8 text-center text-sm text-cuncuna-gray-soft">
          No hay sedes cargadas.
        </p>
      ) : (
        <SortableBoard ids={items.map((i) => i._id)} onMove={move} layout="list">
          <ol className="space-y-3">
            {items.map((loc) => (
              <SortableItem key={loc._id} id={loc._id} className={cn('rounded-3xl bg-white p-4', !loc.visible && 'opacity-60')}>
                {({ handleProps }) => (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <DragHandle handleProps={handleProps} />
                      <span className={cn('h-10 w-10 shrink-0 rounded-blob', COLORS.find((c) => c.value === loc.color)?.cls)} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">
                        {loc.name} {!loc.visible && <span className="text-xs font-bold text-cuncuna-gray-soft">· OCULTA</span>}
                      </p>
                      <p className="text-xs text-cuncuna-gray-soft">
                        {[loc.address, loc.ages, loc.schedule?.length ? loc.schedule.join(' · ') : 'Horarios: consultanos'].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="admin-btn-ghost" onClick={() => setForm({ item: loc })}>
                        Editar
                      </button>
                      <button type="button" className="admin-btn-ghost !text-cuncuna-pink-dark" onClick={() => remove(loc)}>
                        Eliminar
                      </button>
                    </div>
                  </div>
                )}
              </SortableItem>
            ))}
          </ol>
        </SortableBoard>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.item ? 'Editar sede' : 'Nueva sede'}>
        {form && (
          <LocationForm
            key={form.item?._id || 'new'}
            item={form.item}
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
