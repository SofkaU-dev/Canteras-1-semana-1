const mongoose = require('mongoose');

// Una Encuesta define la pregunta y sus opciones posibles.
// Los votos referencian esta colección para saber a qué encuesta pertenecen.
const encuestaSchema = new mongoose.Schema(
  {
    pregunta: {
      type: String,
      required: true,
    },
    // Array dinámico: el instructor define cuántas opciones quiere
    opciones: [
      {
        id: { type: String, required: true },
        label: { type: String, required: true },
      },
    ],
    activa: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Encuesta', encuestaSchema);
