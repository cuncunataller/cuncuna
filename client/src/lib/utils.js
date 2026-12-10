/** Tiny className joiner. */
export const cn = (...classes) => classes.filter(Boolean).join(' ');

/** "patricia-vitalone.JPG" → "patricia-vitalone" ; removes accents and symbols. */
export function slugify(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const stripExtension = (filename = '') => filename.replace(/\.[^.]+$/, '');

/** "mi_cancion-del-saludo.mp3" → "Mi cancion del saludo" */
export function prettifyFilename(filename = '') {
  const base = stripExtension(filename).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return base ? base[0].toUpperCase() + base.slice(1) : '';
}

/** 125.4 → "2:05" */
export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatBytes(bytes = 0) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Smooth scroll to a section id, respecting the fixed navbar. */
export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = el.getBoundingClientRect().top + window.scrollY - 88;
  window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
}

export const uid = () => Math.random().toString(36).slice(2, 10);
