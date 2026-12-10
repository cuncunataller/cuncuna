const { body, param, query } = require('express-validator');
const { isOwnCloudinaryUrl } = require('../config/cloudinary');
const { youTubeId } = require('../config/youtube');
const {
  MEDIA_CATEGORIES,
  MEDIA_RESOURCE_TYPES,
  RESOURCE_TYPES,
  CLOUDINARY_DELIVERY_TYPES,
  SLUG_REGEX,
} = require('../config/constants');

const cloudinaryUrl = (chain) =>
  chain.isString().custom((value) => {
    if (!isOwnCloudinaryUrl(value)) throw new Error('La URL debe ser de tu cuenta de Cloudinary');
    return true;
  });

const publicId = (chain) =>
  chain
    .isString()
    .matches(/^cuncuna\//)
    .withMessage('El publicId debe estar dentro de la carpeta cuncuna/');

const httpsUrl = (chain) =>
  chain
    .isURL({ protocols: ['https'], require_protocol: true })
    .withMessage('El enlace debe empezar con https://');

/** Canva edit links can't be opened by families (or would let them edit): reject them. */
const isCanvaEditLink = (value = '') => /canva\.(com|link)/i.test(value) && /\/edit(\/|\?|#|$)/i.test(value);
const notCanvaEdit = (chain) =>
  chain.custom((value) => {
    if (value && isCanvaEditLink(value)) {
      throw new Error('Ese es un enlace de edición de Canva. Usá Compartir → Enlace público de solo lectura.');
    }
    return true;
  });

const mongoId = param('id').isMongoId().withMessage('Identificador inválido');

/** Accepts a single object or an array and normalizes it to req.body.items. */
function normalizeItems(req, res, next) {
  if (Array.isArray(req.body)) req.body = { items: req.body };
  else if (!Array.isArray(req.body?.items)) req.body = { items: [req.body] };
  next();
}

/** Builds the validators of a media item under a given path prefix ("" or "items.*."). */
function mediaItemRules(prefix, { requireCategory = true } = {}) {
  const p = (field) => `${prefix}${field}`;
  const rules = [
    // Files must come from our Cloudinary; YouTube items carry a YouTube link instead.
    body(p('url'))
      .isString()
      .custom((value, { req, path }) => {
        const index = path.match(/\[(\d+)\]/);
        const rt = index ? req.body.items?.[Number(index[1])]?.resourceType : req.body.resourceType;
        if (rt === 'youtube') {
          if (!youTubeId(value)) throw new Error('El enlace de YouTube no es válido');
        } else if (!isOwnCloudinaryUrl(value)) {
          throw new Error('La URL debe ser de tu cuenta de Cloudinary');
        }
        return true;
      }),
    body(p('publicId'))
      .optional({ values: 'null' })
      .isString()
      .matches(/^cuncuna\//)
      .withMessage('El publicId debe estar dentro de la carpeta cuncuna/'),
    body(p('credits')).optional().isString().isLength({ max: 300 }).trim(),
    body(p('resourceType')).isIn(MEDIA_RESOURCE_TYPES).withMessage('Tipo de archivo inválido'),
    body(p('teamMember')).optional({ values: 'null' }).matches(SLUG_REGEX).withMessage('Slug de profesora inválido'),
    body(p('alt')).optional().isString().isLength({ max: 300 }).trim(),
    body(p('width')).optional({ values: 'null' }).isInt({ min: 0 }).toInt(),
    body(p('height')).optional({ values: 'null' }).isInt({ min: 0 }).toInt(),
    body(p('bytes')).optional({ values: 'null' }).isInt({ min: 0 }).toInt(),
    body(p('format')).optional({ values: 'null' }).isString().isLength({ max: 20 }),
    body(p('kind')).optional().isIn(['song', 'story']).withMessage('Tipo inválido (canción o cuento)'),
    body(p('title')).optional().isString().isLength({ max: 200 }).trim(),
    body(p('composers')).optional().isArray({ max: 10 }),
    body(p('composers.*')).optional().matches(SLUG_REGEX),
    body(p('description')).optional().isString().isLength({ max: 500 }).trim(),
    body(p('duration')).optional({ values: 'null' }).isFloat({ min: 0 }).toFloat(),
    cloudinaryUrl(body(p('coverUrl')).optional({ values: 'null' })),
    publicId(body(p('coverPublicId')).optional({ values: 'null' })),
  ];
  if (requireCategory) {
    rules.push(body(p('category')).isIn(MEDIA_CATEGORIES).withMessage('Categoría inválida'));
  }
  return rules;
}

const listMediaRules = [query('category').optional().isIn(MEDIA_CATEGORIES).withMessage('Categoría inválida')];

const createMediaRules = [
  normalizeItems,
  body('items').isArray({ min: 1, max: 100 }).withMessage('Enviá entre 1 y 100 archivos'),
  ...mediaItemRules('items.*.'),
];

const updateMediaRules = [
  mongoId,
  body('alt').optional().isString().isLength({ max: 300 }).trim(),
  body('kind').optional().isIn(['song', 'story']).withMessage('Tipo inválido (canción o cuento)'),
  body('featured').optional().isBoolean().withMessage('Valor inválido para “inicio”').toBoolean(),
  body('order').optional().isInt({ min: 0 }).toInt(),
  body('category').optional().isIn(MEDIA_CATEGORIES).withMessage('Categoría inválida'),
  body('teamMember').optional({ values: 'null' }).matches(SLUG_REGEX),
  body('title').optional().isString().isLength({ max: 200 }).trim(),
  body('composers').optional().isArray({ max: 10 }),
  body('composers.*').optional().matches(SLUG_REGEX),
  body('credits').optional().isString().isLength({ max: 300 }).trim(),
  // A new YouTube link, or a replacement audio file from our Cloudinary.
  body('url')
    .optional()
    .custom((value) => {
      if (!youTubeId(value) && !isOwnCloudinaryUrl(value)) throw new Error('El enlace no es válido');
      return true;
    }),
  body('publicId').optional({ values: 'null' }).isString().matches(/^cuncuna\//).withMessage('publicId inválido'),
  body('duration').optional({ values: 'null' }).isFloat({ min: 0 }).toFloat(),
  body('bytes').optional({ values: 'null' }).isInt({ min: 0 }).toInt(),
  body('format').optional({ values: 'null' }).isString().isLength({ max: 20 }),
  body('description').optional().isString().isLength({ max: 500 }).trim(),
  cloudinaryUrl(body('coverUrl').optional({ values: 'null' })),
  publicId(body('coverPublicId').optional({ values: 'null' })),
];

const reorderRules = [
  body('ids').isArray({ min: 1, max: 500 }).withMessage('Lista de ids inválida'),
  body('ids.*').isMongoId().withMessage('Identificador inválido en la lista'),
];

const logoRules = mediaItemRules('', { requireCategory: false }).concat(
  body('resourceType').equals('image').withMessage('El logo debe ser una imagen')
);

const resourceRules = (isUpdate = false) => {
  const opt = (chain) => (isUpdate ? chain.optional() : chain);
  return [
    ...(isUpdate ? [mongoId] : []),
    opt(body('title')).isString().trim().isLength({ min: 1, max: 200 }).withMessage('El título es obligatorio'),
    opt(body('description').if(body('type').not().equals('ebook')))
      .isString()
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage('La descripción es obligatoria'),
    body('tip').optional({ values: 'null' }).isString().isLength({ max: 1000 }).trim(),
    opt(body('type')).isIn(RESOURCE_TYPES).withMessage('Tipo inválido (enlace o archivo)'),
    httpsUrl(opt(body('url').if(body('type').isIn(['link', 'file'])))),
    notCanvaEdit(body('url')),
    body('pages').optional().isArray({ max: 120 }).withMessage('Demasiadas páginas (máximo 120)'),
    body('pages').custom((value, { req }) => {
      if (req.body.type === 'book' && !isUpdate && (!Array.isArray(value) || !value.length)) throw new Error('Subí al menos una página');
      return true;
    }),
    cloudinaryUrl(body('pages.*.url')),
    body('pages.*.publicId').custom((v) => {
      if (!/^cuncuna\//.test(v || '')) throw new Error('Página inválida');
      return true;
    }),
    body(['pages.*.width', 'pages.*.height']).optional({ values: 'null' }).isInt({ min: 1 }).toInt(),
    notCanvaEdit(body('viewUrl')),
    body('url').custom((value, { req }) => {
      if (req.body.type === 'file' && value && !isOwnCloudinaryUrl(value)) {
        throw new Error('El archivo debe estar en tu cuenta de Cloudinary');
      }
      return true;
    }),
    body('filePublicId').custom((value, { req }) => {
      if (req.body.type === 'file' && !isUpdate && !value) throw new Error('Falta el archivo');
      if (value && !/^cuncuna\//.test(value)) throw new Error('publicId inválido');
      return true;
    }),
    body('fileResourceType').optional({ values: 'null' }).isIn(CLOUDINARY_DELIVERY_TYPES),
    body('viewUrl')
      .optional({ values: 'falsy' })
      .isURL({ protocols: ['https'], require_protocol: true })
      .withMessage('El enlace para ver online debe empezar con https://'),
    body('fileFormat').optional({ values: 'null' }).isString().isLength({ max: 20 }),
    cloudinaryUrl(body('coverUrl').optional({ values: 'null' })),
    publicId(body('coverPublicId').optional({ values: 'null' })),
    body('visible').optional().isBoolean().toBoolean(),
    body('order').optional().isInt({ min: 0 }).toInt(),
  ];
};

module.exports = {
  mongoId,
  listMediaRules,
  createMediaRules,
  updateMediaRules,
  reorderRules,
  logoRules,
  resourceRules,
};
