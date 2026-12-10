const Media = require('../models/Media');
const { destroyAsset } = require('../config/cloudinary');

const PUBLIC_FIELDS =
  'url publicId resourceType category teamMember alt featured kind order width height format title composers credits description duration coverUrl coverPublicId createdAt';

const EDITABLE_FIELDS = [
  'alt',
  'featured',
  'kind',
  'order',
  'category',
  'teamMember',
  'title',
  'composers',
  'credits',
  'description',
  'coverUrl',
  'coverPublicId',
];

function pickMediaPayload(item) {
  return {
    url: item.url,
    publicId: item.publicId,
    resourceType: item.resourceType,
    category: item.category,
    teamMember: item.teamMember || null,
    alt: item.alt || '',
    width: item.width ?? null,
    height: item.height ?? null,
    format: item.format ?? null,
    bytes: item.bytes ?? null,
    kind: item.kind === 'story' ? 'story' : 'song',
    title: item.title || '',
    composers: Array.isArray(item.composers) ? item.composers : [],
    credits: item.credits || '',
    description: item.description || '',
    duration: item.duration ?? null,
    coverUrl: item.coverUrl || null,
    coverPublicId: item.coverPublicId || null,
  };
}

async function nextOrder(category) {
  const last = await Media.findOne({ category }).sort({ order: -1 }).select('order').lean();
  return last ? last.order + 1 : 0;
}

/** Removes a media doc and its files from Cloudinary. */
async function removeMediaDoc(doc) {
  await destroyAsset(doc.publicId, doc.resourceType);
  if (doc.coverPublicId) await destroyAsset(doc.coverPublicId, 'image');
  await Media.deleteOne({ _id: doc._id });
}

// GET /api/media?category=
async function listMedia(req, res, next) {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const items = await Media.find(filter).sort({ order: 1, createdAt: 1 }).select(PUBLIC_FIELDS).lean();
    res.set('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60');
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

// POST /api/media  (object or array)
async function createMedia(req, res, next) {
  try {
    const items = req.body.items;
    const orderByCategory = {};
    const docs = [];

    for (const raw of items) {
      const payload = pickMediaPayload(raw);

      // A team member has a single photo: replace the previous one.
      if (payload.category === 'team' && payload.teamMember) {
        const previous = await Media.find({ category: 'team', teamMember: payload.teamMember });
        for (const doc of previous) await removeMediaDoc(doc);
      }

      if (orderByCategory[payload.category] === undefined) {
        orderByCategory[payload.category] = await nextOrder(payload.category);
      }
      payload.order = orderByCategory[payload.category]++;
      docs.push(payload);
    }

    const created = await Media.insertMany(docs);
    return res.status(201).json({ items: created });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/media/:id
async function updateMedia(req, res, next) {
  try {
    const doc = await Media.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Archivo no encontrado' });

    const previousCover = doc.coverPublicId;
    const previousCategory = doc.category;

    for (const field of EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) doc[field] = req.body[field];
    }

    // Moving to another category puts it at the end of that category
    // (unless an explicit order was sent).
    if (doc.category !== previousCategory && req.body.order === undefined) {
      doc.order = await nextOrder(doc.category);
    }
    if (doc.category !== 'team') doc.teamMember = null;
    // YouTube items can change their link.
    if (doc.resourceType === 'youtube' && req.body.url) doc.url = req.body.url;
    // Audio items can replace their file (the old one is deleted from Cloudinary below).
    const previousFile = doc.publicId;
    if (doc.resourceType === 'audio' && req.body.publicId && req.body.publicId !== doc.publicId) {
      Object.assign(doc, {
        url: req.body.url,
        publicId: req.body.publicId,
        duration: req.body.duration ?? null,
        format: req.body.format ?? null,
        bytes: req.body.bytes ?? null,
      });
    }
    // Only gallery items (photos or videos) can be featured in the hero.
    if (doc.category !== 'gallery' || doc.resourceType === 'audio') doc.featured = false;

    await doc.save();

    if (previousFile && previousFile !== doc.publicId) await destroyAsset(previousFile, 'audio');
    if (previousCover && previousCover !== doc.coverPublicId) {
      await destroyAsset(previousCover, 'image');
    }

    return res.json({ item: doc });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/media/reorder  { ids: [...] }
async function reorderMedia(req, res, next) {
  try {
    const { ids } = req.body;
    await Media.bulkWrite(
      ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: index } } } }))
    );
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/media/:id
async function deleteMedia(req, res, next) {
  try {
    const doc = await Media.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Archivo no encontrado' });
    await removeMediaDoc(doc);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/media/logo  — replaces the current logo
async function replaceLogo(req, res, next) {
  try {
    const previous = await Media.find({ category: 'logo' });
    const created = await Media.create({ ...pickMediaPayload(req.body), category: 'logo', order: 0 });
    for (const doc of previous) await removeMediaDoc(doc);
    return res.json({ item: created });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listMedia, createMedia, updateMedia, reorderMedia, deleteMedia, replaceLogo };
