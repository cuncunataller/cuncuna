const mongoose = require('mongoose');
const { MEDIA_CATEGORIES, MEDIA_RESOURCE_TYPES } = require('../config/constants');

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: {
      type: String,
      required() {
        return this.resourceType !== 'youtube';
      },
      default: null,
    },
    resourceType: { type: String, enum: MEDIA_RESOURCE_TYPES, required: true },
    category: { type: String, enum: MEDIA_CATEGORIES, required: true, index: true },
    teamMember: { type: String, default: null, index: true }, // slug from client/src/data/team.js
    alt: { type: String, default: '', trim: true, maxlength: 300 },
    featured: { type: Boolean, default: false, index: true }, // gallery photo shown in the home hero
    order: { type: Number, default: 0 },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    format: { type: String, default: null },
    bytes: { type: Number, default: null },

    // Compositions (audio) only
    kind: { type: String, enum: ['song', 'story'], default: 'song' }, // canción | cuento musicalizado
    title: { type: String, default: '', trim: true, maxlength: 200 },
    composers: { type: [String], default: [] }, // team slugs
    credits: { type: String, default: '', trim: true, maxlength: 300 }, // free text: “Letra: … · Música: …”
    description: { type: String, default: '', trim: true, maxlength: 500 },
    duration: { type: Number, default: null }, // seconds (from Cloudinary)
    coverUrl: { type: String, default: null },
    coverPublicId: { type: String, default: null },
  },
  { timestamps: true }
);

mediaSchema.index({ category: 1, order: 1, createdAt: 1 });

module.exports = mongoose.models.Media || mongoose.model('Media', mediaSchema);
