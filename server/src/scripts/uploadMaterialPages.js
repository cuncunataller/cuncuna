/**
 * Uploads the pages of a material (images exported from Canva: 1.jpg, 2.jpg, …) to Cloudinary,
 * in reading order, and prints the `pages` array to paste into client/src/data/ebook.js.
 *
 * Usage (from /server):  node src/scripts/uploadMaterialPages.js <folder> <slug>
 *   e.g.  node src/scripts/uploadMaterialPages.js "C:/Users/…/Rimas en movimiento" rimas
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { cloudinary } = require('../config/cloudinary');

const [folder, slug] = process.argv.slice(2);
if (!folder || !slug) {
  console.error('Uso: node src/scripts/uploadMaterialPages.js <carpeta> <nombre-corto>');
  process.exit(1);
}

const files = fs
  .readdirSync(folder)
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  .sort((a, b) => a.localeCompare(b, 'es', { numeric: true, sensitivity: 'base' }));

(async () => {
  console.log(`📄 ${files.length} página(s) de “${slug}”`);
  const pages = [];
  for (const [i, file] of files.entries()) {
    const res = await cloudinary.uploader.upload(path.join(folder, file), {
      folder: `cuncuna/materiales/${slug}`,
      public_id: String(i + 1).padStart(2, '0'),
      overwrite: true,
      resource_type: 'image',
    });
    pages.push({ url: res.secure_url, width: res.width, height: res.height });
    console.log(`✅ ${i + 1}/${files.length} ${file}`);
  }
  console.log('\npages: ' + JSON.stringify(pages, null, 2));
})().catch((err) => {
  console.error('❌', err.message || err);
  process.exitCode = 1;
});
