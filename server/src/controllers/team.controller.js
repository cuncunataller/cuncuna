const Member = require('../models/Member');
const Media = require('../models/Media');
const { destroyAsset } = require('../config/cloudinary');

const FIELDS = ['name', 'shortName', 'role', 'bio', 'founder', 'seno', 'composer', 'former', 'guest', 'color', 'visible', 'order'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const slugify = (value = '') =>
  String(value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'integrante';

async function uniqueSlug(name) {
  const base = slugify(name);
  let slug = base;
  for (let i = 2; await Member.exists({ slug }); i += 1) slug = `${base}-${i}`;
  return slug;
}

// GET /api/team (public: visible, ordered)
async function listPublic(req, res, next) {
  try {
    const items = await Member.find({ visible: true }).sort({ order: 1, createdAt: 1 }).lean();
    res.set('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60');
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

// GET /api/team/all (admin)
async function listAll(req, res, next) {
  try {
    return res.json({ items: await Member.find().sort({ order: 1, createdAt: 1 }).lean() });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = pick(req.body);
    data.slug = await uniqueSlug(data.name);
    if (data.order === undefined) {
      const last = await Member.findOne().sort({ order: -1 }).select('order').lean();
      data.order = last ? last.order + 1 : 0;
    }
    return res.status(201).json({ item: await Member.create(data) });
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const item = await Member.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Integrante no encontrada' });
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
}

async function reorder(req, res, next) {
  try {
    await Member.bulkWrite(req.body.ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/team/:id — also deletes her photo (Mongo + Cloudinary) and unlinks her from works.
async function remove(req, res, next) {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ message: 'Integrante no encontrada' });

    const photos = await Media.find({ category: 'team', teamMember: member.slug });
    for (const p of photos) {
      await destroyAsset(p.publicId, p.resourceType);
      await p.deleteOne();
    }
    await Media.updateMany({ composers: member.slug }, { $pull: { composers: member.slug } });
    await member.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listPublic, listAll, create, update, reorder, remove };
