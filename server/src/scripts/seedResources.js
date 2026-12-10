/**
 * "Recursos para familias".
 * - Saves the interactive book included in the website, “Jugar, conectar y crecer”
 *   (content in client/src/data/ebook.js), as the FIRST resource, so it is listed and managed
 *   (show/hide, order) from the admin like the others.
 * - Removes the previous resources it replaced.
 * Idempotent. Usage: npm run seed:resources
 */
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const Resource = require('../models/Resource');

const EBOOK = {
  type: 'ebook',
  title: 'Jugar, conectar y crecer',
  description: 'Preguntas y respuestas para conocer nuestra manera de jugar, acompañar y aprender',
};

// Previous resources (old and current titles), replaced by the interactive book.
const REMOVED_TITLES = [
  'Juego, música y estimulación en casa',
  'Ebook de rimas en movimiento',
  'Propuestas de nuestros encuentros',
  'Recursos para conectar',
  'Rimas en movimiento: un recurso para acompañar el desarrollo desde el juego',
  'Jugar de una manera diferente',
];

async function run() {
  await connectDB();
  const { deletedCount } = await Resource.deleteMany({ title: { $in: REMOVED_TITLES }, type: { $ne: 'ebook' } });
  if (deletedCount) console.log(`🗑️  ${deletedCount} recurso(s) anterior(es) eliminado(s)`);

  const existing = await Resource.findOne({ type: 'ebook' });
  if (existing) {
    console.log('✅ “Jugar, conectar y crecer” ya estaba en la base');
    return;
  }
  // Make room at the top and insert it first.
  await Resource.updateMany({}, { $inc: { order: 1 } });
  await Resource.create({ ...EBOOK, url: '', visible: true, order: 0 });
  console.log('✅ “Jugar, conectar y crecer” guardado como primer recurso');
}

run()
  .catch((err) => {
    console.error('❌', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
