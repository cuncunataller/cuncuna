const mongoose = require('mongoose');

// Team members ("Nuestro equipo"). The slug links each one with her photo
// (Media.teamMember) and with the works she created (Media.composers). It never changes.
const memberSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    shortName: { type: String, default: '', trim: true, maxlength: 40 }, // apodo: “Pato”, “Memi”
    role: { type: String, default: '', trim: true, maxlength: 300 },
    bio: { type: String, default: '', trim: true, maxlength: 1500 },
    founder: { type: Boolean, default: false },
    seno: { type: Boolean, default: false },
    composer: { type: Boolean, default: false },
    former: { type: Boolean, default: false }, // ex integrante: se muestra aparte (“Pasaron por Cuncuna”)
    guest: { type: Boolean, default: false }, // músico/a invitado/a: se muestra aparte (“Músicos invitados”)
    color: { type: String, enum: ['yellow', 'pink', 'blue'], default: 'yellow' },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Member || mongoose.model('Member', memberSchema);
