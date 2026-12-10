// Media categories map 1:1 with sections of the landing.
const MEDIA_CATEGORIES = ['logo', 'hero', 'process', 'compositions', 'team', 'group', 'gallery'];
// 'youtube' = a YouTube video link (no file in Cloudinary), used in “Proceso creativo”.
const MEDIA_RESOURCE_TYPES = ['image', 'video', 'audio', 'youtube'];

// Cloudinary folders allowed for signed uploads.
const CLOUDINARY_FOLDERS = {
  logo: 'cuncuna/logo',
  hero: 'cuncuna/hero',
  process: 'cuncuna/process',
  compositions: 'cuncuna/compositions',
  resources: 'cuncuna/resources',
  team: 'cuncuna/team',
  group: 'cuncuna/group', // fotos del equipo como grupo (“Nosotras somos Cuncuna”)
  gallery: 'cuncuna/gallery',
};

// 'book' = pages uploaded as images, shown on the landing as a book you can page through.
// 'ebook' = the interactive book included in the website (“Jugar, conectar y crecer”).
const RESOURCE_TYPES = ['link', 'file', 'book', 'ebook'];
const CLOUDINARY_DELIVERY_TYPES = ['image', 'video', 'raw'];

// kebab-case slug, e.g. "patricia-vitalone"
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

module.exports = {
  MEDIA_CATEGORIES,
  MEDIA_RESOURCE_TYPES,
  CLOUDINARY_FOLDERS,
  RESOURCE_TYPES,
  CLOUDINARY_DELIVERY_TYPES,
  SLUG_REGEX,
};
