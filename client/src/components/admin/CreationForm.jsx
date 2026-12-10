import { useState } from 'react';
import DropZone, { DropArea } from './DropZone';
import CoverInput from './CoverInput';
import ComposerPicker from './ComposerPicker';
import MiniPlayer from './MiniPlayer';
import ProgressBar from './ProgressBar';
import { FOLDERS, uploadSingle, webImageUrl } from '../../services/upload.service';
import { mediaService } from '../../services/media.service';
import { alertError, errorMessage, toastSuccess } from '../../lib/alerts';
import { youTubeEmbed, youTubeId } from '../../lib/youtube';
import { cn, prettifyFilename } from '../../lib/utils';
import { LIMITS, validateAudio } from '../../pages/admin/categories';

export const KIND_LABELS = { song: 'Canción', story: 'Cuento musicalizado' };

const ACCEPT = '.mp3,.wav,.m4a,.ogg,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg';

function Choice({ value, current, onClick, icon, label, hint }) {
  const active = value === current;
  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      aria-pressed={active}
      className={cn(
        'flex-1 rounded-2xl border-2 bg-white px-4 py-3 text-left transition',
        active ? 'border-cuncuna-pink-deep bg-cuncuna-pink-light' : 'border-transparent hover:border-cuncuna-gray/50'
      )}
    >
      <span className="block text-sm font-semibold">
        {icon} {label}
      </span>
      {hint && <span className="mt-0.5 block text-xs text-cuncuna-gray-soft">{hint}</span>}
    </button>
  );
}

/**
 * Create / edit a song or musicalized story. Source: an audio file (uploaded to Cloudinary)
 * or a YouTube link (shown as an embedded video in the website).
 */
export default function CreationForm({ item, onSaved, onCancel }) {
  const editing = !!item;
  const [kind, setKind] = useState(item?.kind || 'song');
  const [source, setSource] = useState(item?.resourceType === 'youtube' ? 'youtube' : 'audio');
  const [audioFile, setAudioFile] = useState(null);
  const [audioPreview, setAudioPreview] = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState(item?.resourceType === 'youtube' ? item.url : '');
  const [title, setTitle] = useState(item?.title || '');
  const [composers, setComposers] = useState(item?.composers || []);
  const [credits, setCredits] = useState(item?.credits || '');
  const [description, setDescription] = useState(item?.description || '');
  const [cover, setCover] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [errors, setErrors] = useState({});
  const [progress, setProgress] = useState(null);
  const [saving, setSaving] = useState(false);

  const ytId = youTubeId(youtubeUrl);
  const hasCurrentAudio = editing && item.resourceType === 'audio';
  const sourceLocked = editing; // the source type can't change once created (delete & create again)

  const pickAudio = ([file]) => {
    const err = validateAudio(file);
    if (err) return setErrors((e) => ({ ...e, audio: err }));
    setErrors((e) => ({ ...e, audio: null }));
    setAudioFile(file);
    if (audioPreview) URL.revokeObjectURL(audioPreview);
    setAudioPreview(URL.createObjectURL(file));
    if (!title) setTitle(prettifyFilename(file.name));
    return null;
  };

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = 'Poné un título';
    if (source === 'audio' && !audioFile && !hasCurrentAudio) e.audio = 'Elegí el archivo de audio';
    if (source === 'youtube' && !ytId) e.youtube = 'Pegá un enlace válido de YouTube (watch, youtu.be o shorts)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const data = {
        kind,
        title: title.trim(),
        composers,
        credits: credits.trim(),
        description: description.trim(),
        alt: title.trim(),
      };

      if (cover) {
        const res = await uploadSingle(cover, FOLDERS.compositions, { resourceType: 'image' });
        Object.assign(data, { coverUrl: webImageUrl(res), coverPublicId: res.public_id });
      } else if (removeCover) {
        Object.assign(data, { coverUrl: null, coverPublicId: null });
      }

      let saved;
      if (editing) {
        if (source === 'youtube') data.url = youtubeUrl.trim();
        if (source === 'audio' && audioFile) {
          // Replacing the audio file: the server deletes the previous one from Cloudinary.
          setProgress(0);
          const res = await uploadSingle(audioFile, FOLDERS.compositions, { resourceType: 'video', onProgress: setProgress });
          Object.assign(data, {
            url: res.secure_url,
            publicId: res.public_id,
            duration: res.duration ?? null,
            format: res.format ?? null,
            bytes: res.bytes ?? null,
          });
        }
        saved = await mediaService.update(item._id, data);
      } else if (source === 'audio') {
        setProgress(0);
        const res = await uploadSingle(audioFile, FOLDERS.compositions, { resourceType: 'video', onProgress: setProgress });
        [saved] = await mediaService.create([
          {
            ...data,
            url: res.secure_url,
            publicId: res.public_id,
            resourceType: 'audio',
            category: 'compositions',
            duration: res.duration ?? null,
            format: res.format ?? null,
            bytes: res.bytes ?? null,
          },
        ]);
      } else {
        [saved] = await mediaService.create([
          { ...data, url: youtubeUrl.trim(), publicId: null, resourceType: 'youtube', category: 'compositions' },
        ]);
      }

      toastSuccess(editing ? 'Cambios guardados' : `${KIND_LABELS[kind]} agregada`);
      onSaved(saved);
    } catch (err) {
      alertError('No se pudo guardar', errorMessage(err));
    } finally {
      setSaving(false);
      setProgress(null);
    }
  };

  const err = (key) => errors[key] && <p className="mt-1 text-xs font-medium text-cuncuna-pink-dark">{errors[key]}</p>;

  return (
    <div className="space-y-6">
      {/* 1. Type */}
      <div>
        <p className="admin-label">1 · ¿Qué es?</p>
        <div className="flex gap-2">
          <Choice value="song" current={kind} onClick={setKind} icon="🎵" label="Canción" />
          <Choice value="story" current={kind} onClick={setKind} icon="📖" label="Cuento musicalizado" />
        </div>
      </div>

      {/* 2. Source */}
      <div>
        <p className="admin-label">2 · ¿Cómo lo vas a cargar?</p>
        {!sourceLocked && (
          <div className="mb-3 flex gap-2">
            <Choice value="audio" current={source} onClick={setSource} icon="🎧" label="Archivo de audio" hint="MP3, WAV, M4A u OGG · hasta 50 MB" />
            <Choice value="youtube" current={source} onClick={setSource} icon="▶️" label="Video de YouTube" hint="Se ve el video en la web" />
          </div>
        )}

        {source === 'audio' ? (
          <div className="space-y-3">
            <DropZone accept={ACCEPT} multiple={false} onFiles={pickAudio} label="Elegir archivo de audio">
              {({ over }) =>
                audioFile ? (
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm">
                    <span className="font-semibold">🎧 {audioFile.name}</span>
                    <span className="ml-2 text-xs text-cuncuna-gray-soft">· clic para cambiar</span>
                  </div>
                ) : (
                  <DropArea
                    over={over}
                    title={hasCurrentAudio ? 'Arrastrá un audio nuevo para reemplazarlo' : 'Arrastrá el audio acá'}
                    subtitle={`hasta ${Math.round(LIMITS.audio / 1024 / 1024)} MB`}
                    pickText="o hacé clic para elegirlo"
                  />
                )
              }
            </DropZone>
            {(audioPreview || hasCurrentAudio) && <MiniPlayer src={audioPreview || item.url} label={title || 'audio'} />}
            {err('audio')}
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="url"
              inputMode="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=…  o  https://youtu.be/…"
              className="admin-input"
              aria-label="Enlace de YouTube"
            />
            {err('youtube')}
            {ytId && (
              <div className="aspect-video overflow-hidden rounded-2xl bg-black">
                <iframe
                  src={youTubeEmbed(ytId)}
                  title="Vista previa del video"
                  className="h-full w-full"
                  allow="accelerometer; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Details */}
      <div className="space-y-4">
        <p className="admin-label">3 · Detalles</p>
        <div>
          <label className="admin-label" htmlFor="cr-title">
            Título *
          </label>
          <input id="cr-title" className="admin-input" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
          {err('title')}
        </div>

        <div>
          <p className="admin-label">Creado por (del equipo)</p>
          <ComposerPicker value={composers} onChange={setComposers} idPrefix="cr" />
        </div>

        <div>
          <label className="admin-label" htmlFor="cr-credits">
            Otros créditos (opcional)
          </label>
          <input
            id="cr-credits"
            className="admin-input"
            value={credits}
            maxLength={300}
            placeholder="Ej. Letra: … · Música: … · Ilustraciones: …"
            onChange={(e) => setCredits(e.target.value)}
          />
        </div>

        <div>
          <label className="admin-label" htmlFor="cr-desc">
            Descripción (opcional)
          </label>
          <textarea
            id="cr-desc"
            rows={3}
            className="admin-input"
            value={description}
            maxLength={500}
            placeholder="Ej. Canción para el momento del saludo. La usamos para empezar cada encuentro."
            onChange={(e) => setDescription(e.target.value)}
          />
          <p className="mt-1 text-right text-[11px] text-cuncuna-gray-soft">{description.length}/500</p>
        </div>

        <CoverInput
          value={cover}
          onChange={(f) => {
            setCover(f);
            if (f) setRemoveCover(false);
          }}
          currentUrl={removeCover ? null : item?.coverUrl}
          onRemoveCurrent={item?.coverUrl ? () => setRemoveCover(true) : undefined}
          label={source === 'youtube' ? 'Foto de portada (opcional: si no, se usa la miniatura del video)' : 'Foto de portada (opcional: si no, se usa el logo)'}
        />
      </div>

      {progress !== null && <ProgressBar value={progress} label="Subiendo audio" />}

      <div className="flex justify-end gap-2 border-t border-cuncuna-gray/20 pt-5">
        <button type="button" className="admin-btn-ghost" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="button" className="admin-btn-primary !px-6" onClick={save} disabled={saving}>
          {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Agregar'}
        </button>
      </div>
    </div>
  );
}
