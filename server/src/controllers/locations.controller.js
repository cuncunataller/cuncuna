const Location = require('../models/Location');

const FIELDS = [
  'name',
  'address',
  'mapsUrl',
  'ages',
  'schedule',
  'inscriptionContact',
  'inscriptionPhone',
  'inscriptionWhatsapp',
  'color',
  'visible',
  'order',
];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

// GET /api/locations (public: only visible)
async function listPublic(req, res, next) {
  try {
    const items = await Location.find({ visible: true }).sort({ order: 1, createdAt: 1 }).lean();
    res.set('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60');
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

// GET /api/locations/all (admin)
async function listAll(req, res, next) {
  try {
    return res.json({ items: await Location.find().sort({ order: 1, createdAt: 1 }).lean() });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = pick(req.body);
    if (data.order === undefined) {
      const last = await Location.findOne().sort({ order: -1 }).select('order').lean();
      data.order = last ? last.order + 1 : 0;
    }
    return res.status(201).json({ item: await Location.create(data) });
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const item = await Location.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Sede no encontrada' });
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
}

async function reorder(req, res, next) {
  try {
    await Location.bulkWrite(req.body.ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const r = await Location.deleteOne({ _id: req.params.id });
    if (!r.deletedCount) return res.status(404).json({ message: 'Sede no encontrada' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listPublic, listAll, create, update, reorder, remove };
