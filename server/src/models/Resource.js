const mongoose = require('mongoose');
const { RESOURCE_TYPES, CLOUDINARY_DELIVERY_TYPES } = require('../config/constants');

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    tip: { type: String, default: '', trim: true, maxlength: 1000 },
    type: { type: String, enum: RESOURCE_TYPES, required: true, default: 'link' },
    url: {
      type: String,
      default: '',
      required() {
        return this.type === 'link' || this.type === 'file';
      },
    },
    // Canva link shown as a book on the landing (filled automatically when saving the link).
    embed: {
      type: { _id: false, url: String, ratio: Number, thumbnail: String },
      default: null,
    },
    // Book pages (type 'book'), in reading order.
    pages: {
      type: [
        {
          _id: false,
          url: { type: String, required: true },
          publicId: { type: String, required: true },
          width: { type: Number, default: null },
          height: { type: Number, default: null },
        },
      ],
      default: [],
    },
    filePublicId: { type: String, default: null },
    fileResourceType: { type: String, enum: [...CLOUDINARY_DELIVERY_TYPES, null], default: null },
    fileFormat: { type: String, default: null }, // pdf, jpg, mp3...
    viewUrl: { type: String, default: null }, // optional online version (e.g. Canva view-only link, with videos)
    coverUrl: { type: String, default: null },
    coverPublicId: { type: String, default: null },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

resourceSchema.index({ visible: 1, order: 1 });

module.exports = mongoose.models.Resource || mongoose.model('Resource', resourceSchema);
