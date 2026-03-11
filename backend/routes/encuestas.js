const express = require('express');
const router = express.Router();
const Encuesta = require('../models/Encuesta');
const Voto = require('../models/Voto');

// GET /api/encuestas
// Lista todas las encuestas con el total de votos de cada una.
router.get('/', async (req, res) => {
  try {
    const encuestas = await Encuesta.find().sort({ createdAt: -1 });

    // Contamos votos por encuesta en una sola consulta agregada.
    // El $match descarta votos huérfanos (encuestaId: null) para evitar
    // que c._id.toString() lance TypeError y rompa el endpoint.
    const conteos = await Voto.aggregate([
      { $match: { encuestaId: { $ne: null } } },
      { $group: { _id: '$encuestaId', total: { $sum: 1 } } },
    ]);

    const mapaConteos = {};
    conteos.forEach((c) => {
      mapaConteos[c._id.toString()] = c.total;
    });

    const resultado = encuestas.map((e) => ({
      _id: e._id,
      pregunta: e.pregunta,
      opciones: e.opciones,
      activa: e.activa,
      totalVotos: mapaConteos[e._id.toString()] || 0,
      createdAt: e.createdAt,
    }));

    res.json(resultado);
  } catch (error) {
    console.error('Error listando encuestas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/encuestas
// Crea una nueva encuesta. Body: { pregunta, opciones: [{ id, label }] }
router.post('/', async (req, res) => {
  const { pregunta, opciones } = req.body;

  if (!pregunta || !Array.isArray(opciones) || opciones.length < 2) {
    return res.status(400).json({
      error: 'Se requiere "pregunta" y al menos 2 "opciones"',
    });
  }

  try {
    const encuesta = new Encuesta({ pregunta, opciones });
    await encuesta.save();
    res.status(201).json(encuesta);
  } catch (error) {
    console.error('Error creando encuesta:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /api/encuestas/:id
// Devuelve los resultados de una encuesta específica con conteo por opción.
router.get('/:id', async (req, res) => {
  try {
    const encuesta = await Encuesta.findById(req.params.id);
    if (!encuesta) {
      return res.status(404).json({ error: 'Encuesta no encontrada' });
    }

    const resultado = await Voto.aggregate([
      { $match: { encuestaId: encuesta._id } },
      { $group: { _id: '$opcion', votos: { $sum: 1 } } },
    ]);

    const mapaVotos = {};
    resultado.forEach((r) => {
      mapaVotos[r._id] = r.votos;
    });

    const opciones = encuesta.opciones.map((o) => ({
      id: o.id,
      label: o.label,
      votos: mapaVotos[o.id] || 0,
    }));

    const total = opciones.reduce((sum, o) => sum + o.votos, 0);

    res.json({ pregunta: encuesta.pregunta, opciones, total });
  } catch (error) {
    console.error('Error obteniendo encuesta:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/encuestas/:id/votos
// Registra un voto. Body: { opcion: "frontend" }
router.post('/:id/votos', async (req, res) => {
  const { opcion } = req.body;

  if (!opcion) {
    return res.status(400).json({ error: 'El campo "opcion" es requerido' });
  }

  try {
    const encuesta = await Encuesta.findById(req.params.id);
    if (!encuesta) {
      return res.status(404).json({ error: 'Encuesta no encontrada' });
    }

    // Validación dinámica: la opción debe existir en la encuesta
    const opcionValida = encuesta.opciones.some((o) => o.id === opcion);
    if (!opcionValida) {
      return res.status(400).json({
        error: 'Opción inválida',
        opciones_validas: encuesta.opciones.map((o) => o.id),
      });
    }

    const voto = new Voto({ encuestaId: encuesta._id, opcion });
    await voto.save();

    res.status(201).json(voto);
  } catch (error) {
    console.error('Error registrando voto:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
