const mongoose = require('mongoose');

// "Sedes" shown in the Inscripciones section.
const locationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    address: { type: String, default: '', trim: true, maxlength: 200 },
    mapsUrl: { type: String, default: '', trim: true, maxlength: 500 },
    ages: { type: String, default: '', trim: true, maxlength: 120 },
    schedule: { type: [String], default: [] }, // one line per day/time; empty = "consultanos"
    // Enrollments are handled by each venue: its own contact and WhatsApp.
    inscriptionContact: { type: String, default: '', trim: true, maxlength: 120 }, // e.g. "Bloom Eventos"
    inscriptionPhone: { type: String, default: '', trim: true, maxlength: 40 }, // to show, e.g. "+54 9 381 699-5946"
    inscriptionWhatsapp: { type: String, default: '', trim: true, maxlength: 20 }, // digits only, for wa.me
    color: { type: String, enum: ['yellow', 'pink', 'blue'], default: 'yellow' },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Location || mongoose.model('Location', locationSchema);
