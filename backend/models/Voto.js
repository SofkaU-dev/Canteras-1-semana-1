const mongoose = require('mongoose');

// Cada documento representa UN voto de UN participante en UNA encuesta.
// encuestaId vincula el voto con su encuesta — sin enum fijo.
const votoSchema = new mongoose.Schema(
  {
    encuestaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Encuesta',
      required: true,
    },
    opcion: {
      type: String,
      required: true,
      // Sin enum — la validación ocurre en la ruta contra las opciones de la encuesta
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Voto', votoSchema);
