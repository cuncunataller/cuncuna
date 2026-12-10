/**
 * One-off migration to Cuncuna's own accounts (MongoDB + Cloudinary).
 * Copies every collection from the OLD database to the NEW one and every Cloudinary file
 * used by them to the NEW Cloudinary account (same public_id), rewriting the URLs.
 * The old accounts are not modified (they stay as a backup).
 *
 * Usage (from /server):
 *   OLD_MONGODB_URI=... NEW_MONGODB_URI=... OLD_CLOUD=... \
 *   NEW_CLOUD=... NEW_API_KEY=... NEW_API_SECRET=... node src/scripts/migrateAccounts.js
 */
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;

const { OLD_MONGODB_URI, NEW_MONGODB_URI, OLD_CLOUD, NEW_CLOUD, NEW_API_KEY, NEW_API_SECRET } = process.env;
for (const [k, v] of Object.entries({ OLD_MONGODB_URI, NEW_MONGODB_URI, OLD_CLOUD, NEW_CLOUD, NEW_API_KEY, NEW_API_SECRET })) {
  if (!v) throw new Error(`Falta ${k}`);
}
cloudinary.config({ cloud_name: NEW_CLOUD, api_key: NEW_API_KEY, api_secret: NEW_API_SECRET, secure: true });

const OLD_PREFIX = `res.cloudinary.com/${OLD_CLOUD}/`;

// https://res.cloudinary.com/<cloud>/<type>/upload/v123/<public_id>.<ext>
function parse(url) {
  const m = url.match(/res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/upload\/(?:v(\d+)\/)?(.+)$/);
  if (!m) return null;
  const [, resourceType, , rest] = m;
  const path = rest.split('?')[0];
  // raw files keep their extension in the public_id; images/videos don't.
  const publicId = resourceType === 'raw' ? path : path.replace(/\.[a-z0-9]+$/i, '');
  return { resourceType, publicId };
}

const walk = (v, fn) => {
  if (typeof v === 'string') return fn(v);
  if (Array.isArray(v)) return v.map((x) => walk(x, fn));
  if (v && typeof v === 'object' && !(v instanceof Date) && !v._bsontype) {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, fn)]));
  }
  return v;
};

async function run() {
  const oldConn = await mongoose.createConnection(OLD_MONGODB_URI).asPromise();
  const newConn = await mongoose.createConnection(NEW_MONGODB_URI).asPromise();
  const cols = (await oldConn.db.listCollections().toArray()).map((c) => c.name);

  // 1) Every Cloudinary URL in use
  const data = {};
  const urls = new Set();
  for (const name of cols) {
    data[name] = await oldConn.db.collection(name).find().toArray();
    data[name].forEach((d) => walk(d, (s) => (s.includes(OLD_PREFIX) && urls.add(s), s)));
  }
  console.log(`📦 ${urls.size} archivo(s) para copiar`);

  // 2) Copy each file (same public_id) and map old URL → new URL
  const map = new Map();
  let i = 0;
  for (const url of urls) {
    i += 1;
    const info = parse(url);
    if (!info) {
      console.log(`⚠️  No se reconoce: ${url}`);
      continue;
    }
    try {
      const res = await cloudinary.uploader.upload(url, {
        public_id: info.publicId,
        resource_type: info.resourceType,
        overwrite: true,
        invalidate: true,
      });
      // Keep the old URL's extension (e.g. HEIC photos served as .jpg).
      const newUrl = url
        .replace(`/${OLD_CLOUD}/`, `/${NEW_CLOUD}/`)
        .replace(/\/upload\/v\d+\//, `/upload/v${res.version}/`);
      map.set(url, newUrl);
      console.log(`✅ ${i}/${urls.size} ${info.publicId}`);
    } catch (err) {
      console.log(`❌ ${i}/${urls.size} ${info.publicId}: ${err.message || JSON.stringify(err.error || err)}`);
    }
  }
  if (map.size !== urls.size) throw new Error('Algunos archivos no se copiaron: no se tocó la base nueva. Volvé a correr el script.');

  // 3) Copy every collection with the new URLs (same _id)
  for (const name of cols) {
    const docs = data[name].map((d) => walk(d, (s) => map.get(s) || s));
    await newConn.db.collection(name).deleteMany({});
    if (docs.length) await newConn.db.collection(name).insertMany(docs);
    console.log(`📄 ${name}: ${docs.length}`);
  }

  // 4) Same indexes (unique emails/slugs, etc.)
  for (const name of cols) {
    const idx = await oldConn.db.collection(name).indexes();
    for (const { key, name: idxName, v, ns, ...opts } of idx) {
      if (idxName === '_id_') continue;
      await newConn.db.collection(name).createIndex(key, { name: idxName, ...opts });
    }
  }

  await oldConn.close();
  await newConn.close();
  console.log('🎉 Listo');
}

run().catch((err) => {
  console.error('❌', err.message);
  process.exitCode = 1;
});
