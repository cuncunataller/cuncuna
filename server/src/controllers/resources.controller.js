const Resource = require('../models/Resource');
const { destroyAsset } = require('../config/cloudinary');
const { canvaEmbedInfo } = require('../config/canva');

const EDITABLE_FIELDS = [
  'title',
  'description',
  'tip',
  'type',
  'url',
  'filePublicId',
  'fileResourceType',
  'fileFormat',
  'viewUrl',
  'coverUrl',
  'coverPublicId',
  'pages',
  'visible',
  'order',
];

function pick(body) {
  const out = {};
  for (const field of EDITABLE_FIELDS) if (body[field] !== undefined) out[field] = body[field];
  return out;
}

// GET /api/resources  (public: only visible)
async function listPublic(req, res, next) {
  try {
    const items = await Resource.find({ visible: true }).sort({ order: 1, createdAt: 1 }).lean();
    res.set('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60');
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

// GET /api/resources/all  (admin: includes hidden)
async function listAll(req, res, next) {
  try {
    const items = await Resource.find().sort({ order: 1, createdAt: 1 }).lean();
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

// POST /api/resources
async function createResource(req, res, next) {
  try {
    const data = pick(req.body);
    if (data.type === 'ebook') return res.status(400).json({ message: 'Ese tipo de recurso no se puede crear' });
    if (data.type === 'link') {
      data.filePublicId = null;
      data.fileResourceType = null;
    }
    data.embed = data.type === 'link' ? await canvaEmbedInfo(data.url) : null;
    if (data.order === undefined) {
      const last = await Resource.findOne().sort({ order: -1 }).select('order').lean();
      data.order = last ? last.order + 1 : 0;
    }
    const item = await Resource.create(data);
    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/resources/:id
async function updateResource(req, res, next) {
  try {
    const doc = await Resource.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Recurso no encontrado' });

    // The book included in the website: it can only be shown/hidden or moved.
    if (doc.type === 'ebook') {
      if (req.body.visible !== undefined) doc.visible = req.body.visible;
      if (req.body.order !== undefined) doc.order = req.body.order;
      await doc.save();
      return res.json({ item: doc });
    }

    const prev = {
      filePublicId: doc.filePublicId,
      fileResourceType: doc.fileResourceType,
      coverPublicId: doc.coverPublicId,
      pages: (doc.pages || []).map((p) => p.publicId),
    };

    const prevUrl = doc.url;
    Object.assign(doc, pick(req.body));
    // Canva link → book data (cover + viewer). Recomputed when the link changes.
    if (doc.type !== 'link') doc.embed = null;
    else if (doc.url !== prevUrl || !doc.embed) doc.embed = await canvaEmbedInfo(doc.url);
    if (doc.type !== 'book') doc.pages = [];
    if (doc.type === 'link' || doc.type === 'book') {
      doc.filePublicId = null;
      doc.fileResourceType = null;
      doc.fileFormat = null;
    }
    await doc.save();

    // Clean up files that were replaced or removed.
    if (prev.filePublicId && prev.filePublicId !== doc.filePublicId) {
      await destroyAsset(prev.filePublicId, prev.fileResourceType || 'image');
    }
    if (prev.coverPublicId && prev.coverPublicId !== doc.coverPublicId) {
      await destroyAsset(prev.coverPublicId, 'image');
    }
    // Book pages that were removed or replaced.
    const kept = new Set((doc.pages || []).map((p) => p.publicId));
    for (const id of prev.pages) if (!kept.has(id)) await destroyAsset(id, 'image');

    return res.json({ item: doc });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/resources/reorder  { ids: [...] }
async function reorderResources(req, res, next) {
  try {
    await Resource.bulkWrite(
      req.body.ids.map((id, index) => ({
        updateOne: { filter: { _id: id }, update: { $set: { order: index } } },
      }))
    );
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/resources/:id
async function deleteResource(req, res, next) {
  try {
    const doc = await Resource.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Recurso no encontrado' });
    if (doc.type === 'ebook') return res.status(400).json({ message: 'Este libro viene incluido en la web: podés ocultarlo, pero no borrarlo.' });

    if (doc.filePublicId) await destroyAsset(doc.filePublicId, doc.fileResourceType || 'image');
    if (doc.coverPublicId) await destroyAsset(doc.coverPublicId, 'image');
    for (const p of doc.pages || []) await destroyAsset(p.publicId, 'image');
    await doc.deleteOne();

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listPublic,
  listAll,
  createResource,
  updateResource,
  reorderResources,
  deleteResource,
};
