import { useRef, useState } from 'react';
import { cn } from '../../lib/utils';

const SYSTEM_FILES = /^(\.|thumbs\.db$|desktop\.ini$)/i;

/** Checks a file against an `accept` string like "image/*,video/*,.png". */
function matchesAccept(file, accept) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .some((t) => (t.endsWith('/*') ? file.type.startsWith(t.slice(0, -1)) : t.startsWith('.') ? name.endsWith(t) : file.type === t));
}

/** Recursively reads a dropped folder (File System Entries API). */
async function readEntry(entry) {
  if (entry.isFile) {
    return new Promise((resolve) => entry.file((f) => resolve([f]), () => resolve([])));
  }
  if (entry.isDirectory) {
    const reader = entry.createReader();
    const all = [];
    // readEntries returns results in batches: keep reading until empty.
    for (;;) {
      const batch = await new Promise((resolve) => reader.readEntries(resolve, () => resolve([])));
      if (!batch.length) break;
      all.push(...batch);
    }
    const nested = await Promise.all(all.map(readEntry));
    return nested.flat();
  }
  return [];
}

/**
 * Accessible drag & drop zone (click / Enter / Space opens the file picker).
 * With `folders`, whole folders can be dropped or picked (subfolders included);
 * only files matching `accept` are kept and system files are ignored.
 * `children` can be a node or a function ({ over, open, openFolder, scanning }) => node.
 * `onFiles(files, { skipped })`.
 */
export default function DropZone({
  accept,
  multiple = true,
  folders = false,
  onFiles,
  disabled = false,
  className,
  children,
  label = 'Elegir archivos',
}) {
  const inputRef = useRef(null);
  const folderRef = useRef(null);
  const depth = useRef(0);
  const [over, setOver] = useState(false);
  const [scanning, setScanning] = useState(false);

  const open = () => !disabled && inputRef.current?.click();
  const openFolder = (e) => {
    e?.stopPropagation();
    if (!disabled) folderRef.current?.click();
  };

  const emit = (rawFiles, { filter = false } = {}) => {
    let files = rawFiles.filter((f) => !SYSTEM_FILES.test(f.name));
    let skipped = 0;
    if (filter) {
      const kept = files.filter((f) => matchesAccept(f, accept));
      skipped = files.length - kept.length;
      files = kept;
    }
    if (!multiple) files = files.slice(0, 1);
    if (files.length || skipped) onFiles(files, { skipped });
  };

  const onDrop = async (e) => {
    e.preventDefault();
    depth.current = 0;
    setOver(false);
    if (disabled) return;

    // Entries must be read synchronously, before any await.
    const entries = folders
      ? Array.from(e.dataTransfer.items || [])
          .map((item) => item.webkitGetAsEntry?.())
          .filter(Boolean)
      : [];
    const hasFolder = entries.some((en) => en.isDirectory);

    if (!hasFolder) {
      emit(Array.from(e.dataTransfer.files || []), { filter: folders });
      return;
    }
    setScanning(true);
    try {
      const files = (await Promise.all(entries.map(readEntry))).flat();
      emit(files, { filter: true });
    } finally {
      setScanning(false);
    }
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-busy={scanning || undefined}
      onClick={open}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        if (disabled) return;
        depth.current += 1;
        setOver(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      className={cn('cursor-pointer outline-none', disabled && 'cursor-not-allowed opacity-60', className)}
      data-over={over || undefined}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        tabIndex={-1}
        onChange={(e) => {
          emit(Array.from(e.target.files || []));
          e.target.value = '';
        }}
      />
      {folders && (
        <input
          ref={folderRef}
          type="file"
          webkitdirectory=""
          directory=""
          multiple
          className="hidden"
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            emit(Array.from(e.target.files || []), { filter: true });
            e.target.value = '';
          }}
        />
      )}
      {typeof children === 'function' ? children({ over, open, openFolder: folders ? openFolder : null, scanning }) : children}
    </div>
  );
}

/** Default visual for a bulk drop area. Shows "Elegir carpeta" when `onPickFolder` is given. */
export function DropArea({ over, scanning, title = 'Arrastrá tus archivos acá', subtitle, onPickFolder, onPickFiles, pickText = 'o hacé clic para elegirlos', pickFilesLabel = '🖼️ Elegir fotos o videos' }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-[2rem] border-2 border-dashed px-6 py-10 text-center transition-colors duration-300',
        over ? 'border-cuncuna-pink-deep bg-cuncuna-pink-light' : 'border-cuncuna-gray/60 bg-white hover:border-cuncuna-pink-deep'
      )}
    >
      <span className="text-4xl" aria-hidden="true">
        {scanning ? '🔎' : over ? '🎉' : '☁️'}
      </span>
      <p className="text-base font-semibold">{scanning ? 'Leyendo la carpeta…' : over ? '¡Soltalos!' : title}</p>
      <p className="text-sm text-cuncuna-gray-soft">
        {pickText}
        {subtitle ? ` · ${subtitle}` : ''}
      </p>
      {(onPickFolder || onPickFiles) && !scanning && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {onPickFiles && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPickFiles();
              }}
              onKeyDown={(e) => e.stopPropagation()}
              className="admin-btn-primary"
            >
              {pickFilesLabel}
            </button>
          )}
          {onPickFolder && (
            <button type="button" onClick={onPickFolder} onKeyDown={(e) => e.stopPropagation()} className="admin-btn-ghost">
              📁 Elegir una carpeta completa
            </button>
          )}
        </div>
      )}
    </div>
  );
}
