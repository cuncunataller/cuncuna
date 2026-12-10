import { useEffect, useMemo, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import Modal from '../../components/admin/Modal';
import { SortableBoard, SortableItem, DragHandle } from '../../components/admin/Sortable';
import PageHeader from '../../components/admin/PageHeader';
import CategoryPage from './CategoryPage';
import DropZone, { DropArea } from '../../components/admin/DropZone';
import ProgressBar from '../../components/admin/ProgressBar';
import { useAdminMedia } from '../../hooks/useAdminMedia';
import { FOLDERS, getSignature, runWithConcurrency, toMediaPayload, uploadToCloudinary } from '../../services/upload.service';
import { mediaService, teamService } from '../../services/media.service';
import { alertError, confirmDelete, errorMessage, toastError, toastSuccess } from '../../lib/alerts';
import { transformUrl } from '../../lib/cloudinary';
import { cn, slugify, stripExtension, uid } from '../../lib/utils';
import { getInitials } from '../../data/team';
import { getMember, useTeam, useTeamStore } from '../../store/teamStore';
import { IMAGE_ACCEPT, validateImage } from './categories';

/**
 * Detects the teacher from a filename, comparing with each slug.
 * "patricia-vitalone.jpg" → patricia-vitalone ; "Paula Kira 2.png" → paula-kira.
 * Ambiguous names (e.g. just "agustina") stay unassigned.
 */
export function matchMember(filename, TEAM) {
  const base = slugify(stripExtension(filename));
  if (!base) return null;
  const exact = TEAM.find((m) => base === m.slug || base.startsWith(`${m.slug}-`));
  if (exact) return exact.slug;

  const tokens = base.split('-').filter((t) => t.length > 2 && !/^\d+$/.test(t));
  if (!tokens.length) return null;

  // Every token of the filename is part of the slug (e.g. "monica-galvan" → monica-galvan-moreno)
  const byTokens = TEAM.filter((m) => tokens.every((t) => m.slug.split('-').includes(t)));
  if (byTokens.length === 1) return byTokens[0].slug;

  // Name + surname of the slug appear in the filename (e.g. "foto-ana-cabrera-2024")
  const bySlug = TEAM.filter((m) => {
    const parts = m.slug.split('-');
    return parts.filter((p) => tokens.includes(p)).length >= 2;
  });
  return bySlug.length === 1 ? bySlug[0].slug : null;
}

async function uploadTeamPhoto(file, slug, signature, onProgress) {
  const result = await uploadToCloudinary(file, signature, { resourceType: 'image', onProgress });
  return toMediaPayload(result, {
    category: 'team',
    resourceType: 'image',
    teamMember: slug,
    alt: `Foto de ${getMember(slug)?.name || 'una profesora de Cuncuna'}`,
  });
}

const COLOR_OPTIONS = [
  { value: 'yellow', label: 'Amarillo', cls: 'bg-cuncuna-yellow' },
  { value: 'pink', label: 'Rosa', cls: 'bg-cuncuna-pink' },
  { value: 'blue', label: 'Celeste', cls: 'bg-cuncuna-blue' },
];

/** Create / edit a team member. The chosen photo is uploaded after saving (new members need a slug first). */
function MemberForm({ member, photo, onSaved, onCancel }) {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [noPreview, setNoPreview] = useState(false); // e.g. HEIC: the browser can't show it until Cloudinary converts it
  useEffect(() => () => photoPreview && URL.revokeObjectURL(photoPreview), [photoPreview]);
  const pickPhoto = ([file]) => {
    const err = validateImage(file);
    if (err) return alertError('Archivo no válido', err);
    setNoPreview(false);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    return null;
  };
  const [f, setF] = useState({
    name: member?.name || '',
    shortName: member?.shortName || '',
    role: member?.role || '',
    bio: member?.bio || '',
    founder: !!member?.founder,
    seno: !!member?.seno,
    composer: !!member?.composer,
    former: !!member?.former,
    guest: !!member?.guest,
    color: member?.color || 'yellow',
    visible: member?.visible ?? true,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (k) => () => setF((s) => ({ ...s, [k]: !s[k] }));

  const save = async () => {
    if (!f.name.trim()) {
      setError('Poné el nombre');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...f, name: f.name.trim(), shortName: f.shortName.trim(), role: f.role.trim(), bio: f.bio.trim() };
      const saved = member?._id ? await teamService.update(member._id, payload) : await teamService.create(payload);
      toastSuccess(member?._id ? 'Cambios guardados' : 'Integrante agregada');
      onSaved(saved, photoFile);
    } catch (err) {
      alertError('No se pudo guardar', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const check = (k, label, hint) => (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white px-4 py-3">
      <input type="checkbox" checked={f[k]} onChange={toggle(k)} className="mt-0.5 h-5 w-5 accent-cuncuna-pink-deep" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-cuncuna-gray-soft">{hint}</span>}
      </span>
    </label>
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="admin-label">Foto (opcional)</p>
        <DropZone accept={IMAGE_ACCEPT} multiple={false} onFiles={pickPhoto} disabled={saving} label="Elegir foto">
          {({ over }) => {
            const src = photoPreview || (photo ? transformUrl(photo.url, { width: 240, height: 240 }) : null);
            return (
              <div
                className={cn(
                  'flex items-center gap-4 rounded-3xl border-2 border-dashed p-3 transition-colors',
                  over ? 'border-cuncuna-pink-deep bg-cuncuna-pink-light' : 'border-cuncuna-gray/40 bg-white'
                )}
              >
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-cuncuna-cream-deep">
                  {src && noPreview ? (
                    <span className="text-3xl" aria-hidden="true">📷</span>
                  ) : src ? (
                    <img src={src} alt="" className="h-full w-full object-cover" onError={() => setNoPreview(true)} />
                  ) : (
                    <span className="text-2xl font-bold text-cuncuna-gray/80">{getInitials(f.name || '?')}</span>
                  )}
                </div>
                <div className="text-sm">
                  <p className="font-semibold">{src ? 'Tocá o arrastrá para cambiarla' : 'Tocá o arrastrá una foto'}</p>
                  <p className="text-xs text-cuncuna-gray-soft">
                    {photoFile ? `Se sube al guardar: ${photoFile.name}` : 'Cualquier foto: JPG, PNG, HEIC (iPhone), WebP… hasta 10 MB'}
                  </p>
                </div>
              </div>
            );
          }}
        </DropZone>
      </div>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <div>
          <label className="admin-label" htmlFor="mb-name">
            Nombre y apellido *
          </label>
          <input id="mb-name" className="admin-input" value={f.name} onChange={set('name')} />
          {error && <p className="mt-1 text-xs font-medium text-cuncuna-pink-dark">{error}</p>}
        </div>
        <div>
          <label className="admin-label" htmlFor="mb-short">
            Apodo (opcional)
          </label>
          <input id="mb-short" className="admin-input" value={f.shortName} onChange={set('shortName')} placeholder="Ej. Memi" />
        </div>
      </div>
      <div>
        <label className="admin-label" htmlFor="mb-role">
          Rol / formación (se ve en rosa, opcional)
        </label>
        <input id="mb-role" className="admin-input" value={f.role} onChange={set('role')} placeholder="Ej. Fonoaudióloga" />
      </div>
      <div>
        <label className="admin-label" htmlFor="mb-bio">
          Presentación (opcional)
        </label>
        <textarea id="mb-bio" rows={4} className="admin-input" value={f.bio} onChange={set('bio')} placeholder="Unas líneas con sus propias palabras" />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {check('seno', '🎵 Es seño', 'Muestra la etiqueta “Seño”')}
        {check('composer', '🎼 Es compositora', 'Muestra la etiqueta “Compositora”')}
        {check('founder', '⭐ Es fundadora', 'Aparece arriba, más grande')}
        {check('guest', '🎻 Músico invitado', 'Aparece en el equipo con la etiqueta “Músico invitado”')}
        {check('former', '👋 Es ex integrante', 'Sigue en el equipo, con la etiqueta “Ex seño” o “Ex integrante”')}
        {check('visible', 'Visible en la web', 'Desmarcá para ocultarla sin borrarla')}
      </div>
      <div>
        <p className="admin-label">Color</p>
        <div className="flex gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setF((s) => ({ ...s, color: c.value }))}
              aria-pressed={f.color === c.value}
              className={cn(
                'flex items-center gap-2 rounded-full border-2 bg-white px-3 py-1.5 text-sm',
                f.color === c.value ? 'border-cuncuna-gray-dark' : 'border-transparent'
              )}
            >
              <span className={cn('h-4 w-4 rounded-full', c.cls)} aria-hidden="true" />
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-cuncuna-gray/20 pt-5">
        <button type="button" className="admin-btn-ghost" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="button" className="admin-btn-primary !px-6" onClick={save} disabled={saving}>
          {saving ? 'Guardando…' : member?._id ? 'Guardar cambios' : 'Agregar integrante'}
        </button>
      </div>
    </div>
  );
}

function MemberCard({ member, photo, onUpload, onDelete, progress, onEdit, onRemove, handleProps }) {
  const uploading = progress !== undefined;
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };
  return (
    <DropZone
      accept={IMAGE_ACCEPT}
      multiple={false}
      onFiles={([f]) => onUpload(member, f)}
      disabled={uploading}
      label={`Subir foto de ${member.name}`}
      className="h-full"
    >
      {({ over }) => (
        <article
          className={cn(
            'relative flex h-full flex-col overflow-hidden rounded-[2rem] border-2 bg-white transition-colors',
            over ? 'border-cuncuna-pink-deep bg-cuncuna-pink-light' : 'border-transparent hover:border-cuncuna-gray/40',
            member.visible === false && 'opacity-60'
          )}
        >
          <div className="relative aspect-square bg-cuncuna-cream-deep">
            {photo ? (
              <img src={transformUrl(photo.url, { width: 400, height: 400 })} alt={photo.alt} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-cuncuna-gray-soft">
                <span className="text-4xl font-bold text-cuncuna-gray/80">{getInitials(member.name)}</span>
                <span className="text-xs font-semibold uppercase tracking-wide">Sin foto</span>
              </div>
            )}
            {over && <div className="absolute inset-0 flex items-center justify-center bg-cuncuna-pink/70 text-lg font-bold">Soltá la foto 💛</div>}
            {handleProps && <DragHandle handleProps={handleProps} className="absolute right-3 top-3" />}
            <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
              {member.founder && <span className="rounded-full bg-cuncuna-yellow px-2 py-0.5 text-[10px] font-bold uppercase">Fundadora</span>}
              {member.guest && <span className="rounded-full bg-cuncuna-blue px-2 py-0.5 text-[10px] font-bold uppercase">Invitado</span>}
              {member.former && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase">Ex integrante</span>}
              {member.visible === false && (
                <span className="rounded-full bg-cuncuna-gray-dark px-2 py-0.5 text-[10px] font-bold uppercase text-white">Oculta</span>
              )}
            </div>
          </div>
          <div className="flex flex-1 flex-col p-4">
            <h3 className="line-clamp-2 min-h-[2.5rem] font-semibold leading-tight">{member.name}</h3>
            <div className="mt-1 flex min-h-[1.25rem] flex-wrap gap-1">
              {member.seno && <span className="rounded-full bg-cuncuna-yellow px-2 py-0.5 text-[10px] font-bold">🎵 {member.former ? 'Ex seño' : 'Seño'}</span>}
              {member.composer && <span className="rounded-full bg-cuncuna-blue px-2 py-0.5 text-[10px] font-bold">🎼 Compositora</span>}
            </div>
            <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs text-cuncuna-gray-soft">{member.role || '—'}</p>
            {uploading ? (
              <ProgressBar value={progress} className="mt-auto" label={`Subiendo foto de ${member.name}`} />
            ) : (
              <div className="mt-auto flex flex-wrap gap-1.5 pt-3 text-xs">
                <span className="rounded-full bg-cuncuna-blue-light px-3 py-1 font-semibold">{photo ? 'Cambiar foto' : 'Subir foto'}</span>
                {photo && (
                  <button type="button" onClick={stop(() => onDelete(member, photo))} className="rounded-full bg-cuncuna-cream px-3 py-1 font-semibold">
                    Quitar foto
                  </button>
                )}
                <button type="button" onClick={stop(() => onEdit(member))} className="rounded-full bg-cuncuna-yellow-light px-3 py-1 font-semibold">
                  ✏️ Editar
                </button>
                <button
                  type="button"
                  onClick={stop(() => onRemove(member))}
                  className="rounded-full bg-cuncuna-pink-light px-3 py-1 font-semibold text-cuncuna-pink-dark"
                  aria-label={`Eliminar a ${member.name}`}
                >
                  🗑
                </button>
              </div>
            )}
          </div>
        </article>
      )}
    </DropZone>
  );
}

export default function TeamPage() {
  const { items, reload, removeMany } = useAdminMedia('team');
  const team = useTeam({ admin: true });
  const setMembers = useTeamStore((st) => st.setMembers);
  const reloadTeam = useTeamStore((st) => st.reload);
  const [form, setForm] = useState(null); // null | {} | { member }
  const TEAM = team;

  const moveMember = async (activeId, overId) => {
    const next = arrayMove(
      team,
      team.findIndex((m) => m._id === activeId),
      team.findIndex((m) => m._id === overId)
    );
    setMembers(next);
    try {
      await teamService.reorder(next.map((m) => m._id));
    } catch (err) {
      toastError(errorMessage(err));
      reloadTeam();
    }
  };

  const removeMember = async (member) => {
    const ok = await confirmDelete({
      title: `¿Eliminar a ${member.name}?`,
      text: 'Deja de aparecer en la web y se borra su foto. No se puede deshacer.',
    });
    if (!ok) return;
    try {
      await teamService.remove(member._id);
      toastSuccess('Integrante eliminada');
      reloadTeam();
      reload();
    } catch (err) {
      toastError(errorMessage(err));
    }
  };
  const [progressBySlug, setProgressBySlug] = useState({});
  const [bulk, setBulk] = useState([]); // [{ id, file, preview, slug, error, progress, status }]
  const [bulkBusy, setBulkBusy] = useState(false);

  const photoOf = (slug) => items.find((m) => m.teamMember === slug);
  const missing = TEAM.filter((m) => !photoOf(m.slug)).length;

  // Single card upload (replaces the previous photo; the API deletes it from Cloudinary)
  const uploadForMember = async (member, file) => {
    const error = validateImage(file);
    if (error) return alertError('Archivo no válido', error);
    setProgressBySlug((p) => ({ ...p, [member.slug]: 0 }));
    try {
      const signature = await getSignature(FOLDERS.team);
      const payload = await uploadTeamPhoto(file, member.slug, signature, (v) =>
        setProgressBySlug((p) => ({ ...p, [member.slug]: v }))
      );
      await mediaService.create([payload]);
      toastSuccess(`Foto de ${member.name} actualizada`);
      reload();
    } catch (err) {
      alertError('No se pudo subir la foto', errorMessage(err));
    } finally {
      setProgressBySlug(({ [member.slug]: _, ...rest }) => rest);
    }
  };

  const deletePhoto = async (member, photo) => {
    if (await confirmDelete({ title: `¿Quitar la foto de ${member.name}?`, text: 'Se mostrarán sus iniciales.' })) {
      removeMany([photo._id]);
    }
  };

  // ── Bulk: assign by filename ───────────────────────────────────────────────
  const addBulk = (files) => {
    setBulk((list) => [
      ...list,
      ...files.map((file) => ({
        id: uid(),
        file,
        preview: URL.createObjectURL(file),
        slug: matchMember(file.name, team),
        error: validateImage(file),
        progress: 0,
        status: 'pending',
      })),
    ]);
  };
  const setBulkItem = (id, patch) => setBulk((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const removeBulk = (id) =>
    setBulk((list) => {
      const it = list.find((x) => x.id === id);
      if (it) URL.revokeObjectURL(it.preview);
      return list.filter((x) => x.id !== id);
    });

  const duplicates = useMemo(() => {
    const counts = {};
    bulk.filter((b) => b.slug && !b.error).forEach((b) => (counts[b.slug] = (counts[b.slug] || 0) + 1));
    return Object.keys(counts).filter((k) => counts[k] > 1);
  }, [bulk]);
  const ready = bulk.filter((b) => b.slug && !b.error && b.status !== 'done');
  const unassigned = bulk.filter((b) => !b.slug && !b.error).length;

  const startBulk = async () => {
    if (duplicates.length) return alertError('Hay fotos repetidas', 'Cada profesora puede tener una sola foto. Corregí la asignación.');
    setBulkBusy(true);
    try {
      const signature = await getSignature(FOLDERS.team);
      const settled = await runWithConcurrency(
        ready.map((it) => async () => {
          setBulkItem(it.id, { status: 'uploading', error: null });
          try {
            const payload = await uploadTeamPhoto(it.file, it.slug, signature, (v) => setBulkItem(it.id, { progress: v }));
            setBulkItem(it.id, { status: 'uploaded' });
            return { id: it.id, payload };
          } catch (err) {
            setBulkItem(it.id, { status: 'failed', error: errorMessage(err, 'Falló la subida') });
            throw err;
          }
        }),
        3
      );
      const ok = settled.filter((s) => s.status === 'fulfilled').map((s) => s.value);
      if (ok.length) {
        await mediaService.create(ok.map((o) => o.payload));
        ok.forEach((o) => removeBulk(o.id));
        toastSuccess(`${ok.length} foto(s) asignada(s)`);
        reload();
      }
    } catch (err) {
      toastError(errorMessage(err, 'No se pudieron guardar las fotos'));
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div>
      <PageHeader category="team" count={items.length} countLabel="foto">
        <p
          className={cn(
            'mt-4 inline-flex rounded-2xl px-4 py-2 text-sm font-semibold',
            missing ? 'bg-cuncuna-pink-light text-cuncuna-pink-dark' : 'bg-whatsapp/15 text-whatsapp-dark'
          )}
        >
          {missing ? `${missing} de ${TEAM.length} integrantes todavía no tienen foto` : '¡Todas tienen foto! 🎉'}
        </p>
        <div className="mt-5">
          <button type="button" className="admin-btn-primary !px-6 !py-3 text-base" onClick={() => setForm({})}>
            ＋ Agregar integrante
          </button>
        </div>
      </PageHeader>

      {/* “Nosotras somos Cuncuna”: photos of the whole team (category "group") */}
      <CategoryPage category="group" embedded />

      <h2 className="mb-1 text-xl font-bold">👩‍🏫 Integrantes</h2>
      <p className="mb-4 text-sm text-cuncuna-gray-soft">
        Arrastrá la foto sobre la tarjeta de cada integrante (o hacé clic en la tarjeta). Para cambiar el orden de la web, arrastrá desde ⠿.
      </p>
      <SortableBoard ids={team.filter((m) => m._id).map((m) => m._id)} onMove={moveMember}>
        <ul className="grid auto-rows-fr grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {team.map((m) =>
            m._id ? (
              <SortableItem key={m._id} id={m._id} className="h-full">
                {({ handleProps }) => (
                  <MemberCard
                    member={m}
                    photo={photoOf(m.slug)}
                    onUpload={uploadForMember}
                    onDelete={deletePhoto}
                    progress={progressBySlug[m.slug]}
                    onEdit={(member) => setForm({ member })}
                    onRemove={removeMember}
                    handleProps={handleProps}
                  />
                )}
              </SortableItem>
            ) : null
          )}
        </ul>
      </SortableBoard>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.member ? `Editar a ${form.member.name}` : 'Nueva integrante'}>
        {form && (
          <MemberForm
            key={form.member?._id || 'new'}
            member={form.member}
            photo={form.member ? photoOf(form.member.slug) : null}
            onCancel={() => setForm(null)}
            onSaved={async (saved, file) => {
              setForm(null);
              await reloadTeam();
              if (file) uploadForMember(saved, file);
            }}
          />
        )}
      </Modal>

      {/* Quick option: bulk by filename */}
      <section className="mt-14" aria-labelledby="bulk-title">
        <h2 id="bulk-title" className="text-lg font-bold">
          Opción rápida: subir varias y asignar por nombre de archivo
        </h2>
        <p className="mb-4 mt-1 text-sm text-cuncuna-gray-soft">
          Nombrá cada archivo con el nombre de la profesora, por ejemplo <strong>Patricia Vitalone.jpg</strong>.
        </p>
        <DropZone accept={IMAGE_ACCEPT} onFiles={addBulk} disabled={bulkBusy} label="Subir varias fotos del equipo">
          {({ over }) => <DropArea over={over} title="Arrastrá varias fotos del equipo" subtitle="hasta 10 MB cada una" />}
        </DropZone>

        {bulk.length > 0 && (
          <div className="mt-6 rounded-[2rem] bg-white p-5 shadow-soft">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold">
                {ready.length} lista(s) para subir
                {unassigned > 0 && <span className="text-cuncuna-pink-dark"> · {unassigned} sin asignar (elegí a mano)</span>}
                {duplicates.length > 0 && <span className="text-cuncuna-pink-dark"> · profesoras repetidas</span>}
              </p>
              <button type="button" onClick={startBulk} disabled={bulkBusy || !ready.length || duplicates.length > 0} className="admin-btn-primary">
                {bulkBusy ? 'Subiendo…' : `Subir ${ready.length} foto(s)`}
              </button>
            </div>
            <ul className="space-y-3">
              {bulk.map((it) => (
                <li
                  key={it.id}
                  className={cn(
                    'flex flex-wrap items-center gap-4 rounded-3xl p-3',
                    !it.slug || it.error || duplicates.includes(it.slug) ? 'bg-cuncuna-pink-light' : 'bg-cuncuna-cream'
                  )}
                >
                  <img src={it.preview} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{it.file.name}</p>
                    {it.error ? (
                      <p className="text-xs font-semibold text-cuncuna-pink-dark">{it.error}</p>
                    ) : !it.slug ? (
                      <p className="text-xs font-semibold text-cuncuna-pink-dark">No coincide con ninguna profesora: elegila a mano</p>
                    ) : duplicates.includes(it.slug) ? (
                      <p className="text-xs font-semibold text-cuncuna-pink-dark">Esta profesora tiene más de una foto en la lista</p>
                    ) : (
                      <p className="text-xs text-cuncuna-gray-soft">Asignada automáticamente ✓</p>
                    )}
                    {(it.status === 'uploading' || it.status === 'uploaded') && <ProgressBar value={it.progress} className="mt-2" />}
                  </div>
                  <select
                    value={it.slug || ''}
                    onChange={(e) => setBulkItem(it.id, { slug: e.target.value || null })}
                    aria-label={`Profesora para ${it.file.name}`}
                    className="admin-input !w-auto min-w-[12rem]"
                    disabled={bulkBusy}
                  >
                    <option value="">— Elegir profesora —</option>
                    {TEAM.map((m) => (
                      <option key={m.slug} value={m.slug}>
                        {m.name}
                        {photoOf(m.slug) ? ' (reemplaza)' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeBulk(it.id)}
                    disabled={bulkBusy}
                    aria-label={`Quitar ${it.file.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-bold shadow"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
