/**
 * One-off: uploads PDF resources from a local folder to Cloudinary (cuncuna/resources)
 * and creates the matching "Recursos para familias" entries. Skips titles that already exist.
 * Usage: node src/scripts/uploadPdfResources.js "<carpeta>"
 */
const path = require('path');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const { cloudinary } = require('../config/cloudinary');
const Resource = require('../models/Resource');

const folder = process.argv[2];

const ITEMS = [
  {
    file: 'Jugar_conectar_y_crecer_liviano.pdf',
    title: 'Jugar, conectar y crecer',
    description:
      'Preguntas y respuestas para conocer nuestra manera de jugar, acompañar y aprender: qué es Cuncuna, por qué repetimos, por qué compartimos clases entre edades, qué lugar ocupa el juego y cómo se organiza un encuentro.',
    tip: '',
  },
  {
    file: 'Recursos para conectar.pdf',
    title: 'Recursos para conectar',
    description:
      'Propuestas simples con shakers, rimas, pañuelos, sonajas y maracas para estimular la motricidad, el lenguaje, el desarrollo sensorial, la regulación emocional y el vínculo. En colaboración con Espacio Janguia.',
    tip: 'No necesitás materiales costosos. Necesitás presencia, disponibilidad y ganas de compartir.',
  },
  {
    file: 'Rimas en movimiento Un recurso para acompañar el desarrollo desde el juego Cuncuna Taller.pdf',
    title: 'Rimas en movimiento: un recurso para acompañar el desarrollo desde el juego',
    description:
      'Rimas con gestos y movimientos, inspiradas en la metodología de Tamara Chubarovsky, para acompañar momentos cotidianos: despertar, comer, el baño, la espera o volver a la calma.',
    tip: 'Elegí una rima, aprendela primero y repetila durante varios días o semanas. Ofrecela con tu cuerpo, tu voz y tu presencia: no hace falta mostrarle el video al niño.',
  },
  {
    file: 'JUGAR DE UNA MANERA DIFERENTE (1).pdf',
    title: 'Jugar de una manera diferente',
    description:
      'La presentación de Cuncuna: el juego como el trabajo de los niños, cómo lograr un aprendizaje significativo desde el corazón, la cabeza y el cuerpo, la estructura de una clase y los recursos que usamos.',
    tip: '',
  },
];

async function run() {
  if (!folder) throw new Error('Indicá la carpeta con los PDF');
  await connectDB();
  const last = await Resource.findOne().sort({ order: -1 }).select('order').lean();
  let order = last ? last.order + 1 : 0;

  for (const item of ITEMS) {
    if (await Resource.findOne({ title: item.title })) {
      console.log(`↷ Ya existe: ${item.title}`);
      continue;
    }
    try {
      const res = await cloudinary.uploader.upload(path.join(folder, item.file), {
        folder: 'cuncuna/resources',
        resource_type: 'image', // PDFs as "image": allows fl_attachment downloads
        use_filename: true,
        unique_filename: true,
      });
      await Resource.create({
        title: item.title,
        description: item.description,
        tip: item.tip,
        type: 'file',
        url: res.secure_url,
        filePublicId: res.public_id,
        fileResourceType: res.resource_type,
        fileFormat: res.format || 'pdf',
        visible: true,
        order: order++,
      });
      console.log(`✅ ${item.title} → ${res.secure_url}`);
    } catch (err) {
      console.error(`❌ ${item.title}: ${err.message || err.error?.message}`);
    }
  }
}

run()
  .catch((err) => {
    console.error('❌', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
