// Admin categories — each one maps to a section of the landing.

export const MB = 1024 * 1024;

export const LIMITS = {
  image: 10 * MB,
  video: 100 * MB,
  audio: 50 * MB,
  resource: 20 * MB,
};

export const ADMIN_CATEGORIES = [
  {
    key: 'logo',
    label: 'Logo',
    icon: '🐛',
    section: 'Se muestra en la barra de navegación y en el pie de página.',
  },
  {
    key: 'compositions',
    label: 'Proceso creativo',
    icon: '🎵',
    section: 'Canciones y cuentos musicalizados. Se muestran en “Proceso creativo” de la web: los audios en un reproductor y los de YouTube como videos.',
    hint: 'Cada obra puede ser un archivo de audio o un enlace de YouTube, con título, quién la creó, descripción y foto de portada.',
  },
  {
    key: 'resources',
    label: 'Recursos para familias',
    icon: '📚',
    section: 'Se muestran en “Recursos para familias”. Solo los visibles.',
  },
  {
    key: 'locations',
    label: 'Sedes',
    icon: '📍',
    section: 'Se muestran en “Inscripciones”, con su botón para inscribirse por WhatsApp.',
  },
  {
    key: 'team',
    label: 'Equipo',
    icon: '👩‍🏫',
    section: 'Fotos de cada profesora en “Nuestro equipo”.',
  },
  {
    key: 'group',
    label: 'Grupo',
    icon: '💞',
    section: 'Fotos de todo el equipo junto. Se muestran en “Somos Cuncuna”, al comienzo de “Nuestro equipo” en la web.',
    hint: 'Si subís varias, se muestran como un collage que va cambiando suave. Arrastrá para elegir el orden: la primera es la principal.',
    imagesOnly: true,
    inSidebar: false, // managed inside "Equipo"
  },
  {
    key: 'gallery',
    label: 'Galería',
    icon: '📸',
    section: 'Se muestran (fotos y videos) en “Momentos de nuestras clases”, dentro de “Acompañamiento a las familias”.',
    hint: 'Tocá “⭐ Inicio” en las fotos o videos para mostrarlos a pantalla completa en el Inicio. Para que no se corten: en la computadora se usan las HORIZONTALES y en el celular las VERTICALES, así que marcá de los dos tipos. Si marcás varias, se van alternando. Si no marcás ninguna, se muestra el logo.',
  },
];

// Categories a generic media item can be moved to.
// The gallery is now the only photo/video category, so there is nowhere to move items to.
export const MOVABLE_CATEGORIES = [];

export const getCategory = (key) => ADMIN_CATEGORIES.find((c) => c.key === key);

// Any photo format (incl. iPhone HEIC, which Windows often reports without a MIME type).
const IMAGE_EXT = /\.(jpe?g|png|gif|webp|avif|heic|heif|bmp|tiff?|svg|jfif)$/i;
export const IMAGE_ACCEPT = 'image/*,.heic,.heif,.avif,.jfif';
const AUDIO_EXT = /\.(mp3|wav|m4a|ogg|oga)$/i;

export const fileKind = (file) => {
  if (file.type.startsWith('image/') || IMAGE_EXT.test(file.name)) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/') || AUDIO_EXT.test(file.name)) return 'audio';
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf';
  return 'other';
};

/** Validates images (≤10 MB) and videos (≤100 MB). Returns an error message or null. */
export function validateImageOrVideo(file) {
  const kind = fileKind(file);
  if (kind === 'image') return file.size > LIMITS.image ? 'La imagen supera 10 MB' : null;
  if (kind === 'video') return file.size > LIMITS.video ? 'El video supera 100 MB' : null;
  return 'Formato no permitido (solo imágenes o videos)';
}

export function validateImage(file, maxBytes = LIMITS.image) {
  if (fileKind(file) !== 'image') return 'Solo se permiten imágenes';
  return file.size > maxBytes ? `La imagen supera ${Math.round(maxBytes / MB)} MB` : null;
}

export function validateAudio(file) {
  if (fileKind(file) !== 'audio') return 'Formato no permitido (MP3, WAV, M4A u OGG)';
  return file.size > LIMITS.audio ? 'El audio supera 50 MB' : null;
}
