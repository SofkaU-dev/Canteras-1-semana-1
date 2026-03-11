const express = require('express');
const router = express.Router();
const Voto = require('../models/Voto');

// Catálogo de opciones válidas con sus etiquetas para mostrar.
// Están hardcodeadas aquí porque son el "vocabulario" de la sesión —
// no vienen de la base de datos, son parte de la lógica de negocio.
const OPCIONES = [
  { id: 'frontend', label: 'Frontend / Interfaces' },
  { id: 'backend', label: 'Backend / Servidores' },
  { id: 'datos', label: 'Datos / Bases de datos' },
  { id: 'ia', label: 'Inteligencia Artificial' },
];

// GET /api/votos
// Devuelve el conteo actual de votos agrupado por opción.
// Siempre incluye todas las opciones (aunque tengan 0 votos).
router.get('/', async (req, res) => {
  try {
    // $group de MongoDB cuenta documentos por valor de "opcion"
    // Equivale a: SELECT opcion, COUNT(*) FROM votos GROUP BY opcion
    const resultado = await Voto.aggregate([
      {
        $group: {
          _id: '$opcion',
          votos: { $sum: 1 },
        },
      },
    ]);

    // Convertimos el resultado de Mongo a un mapa para búsqueda rápida
    const mapaVotos = {};
    resultado.forEach((item) => {
      mapaVotos[item._id] = item.votos;
    });

    // Combinamos con OPCIONES para garantizar que todas aparecen,
    // incluso las que tienen 0 votos (que no estarían en el aggregate)
    const opciones = OPCIONES.map((opcion) => ({
      id: opcion.id,
      label: opcion.label,
      votos: mapaVotos[opcion.id] || 0,
    }));

    const total = opciones.reduce((sum, o) => sum + o.votos, 0);

    res.json({
      pregunta: '¿Qué área de software te llama más la atención?',
      opciones,
      total,
    });
  } catch (error) {
    console.error('Error obteniendo votos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/votos
// Recibe { "opcion": "backend" } y guarda un nuevo voto en MongoDB.
// El enum en el schema de Mongoose valida automáticamente la opción.
router.post('/', async (req, res) => {
  const { opcion } = req.body;

  // Validación básica: el campo debe existir en el body
  if (!opcion) {
    return res.status(400).json({ error: 'El campo "opcion" es requerido' });
  }

  try {
    // new Voto() crea el documento en memoria,
    // .save() lo persiste en MongoDB y dispara la validación del enum
    const voto = new Voto({ opcion });
    await voto.save();

    // 201 Created — el recurso fue creado exitosamente
    res.status(201).json(voto);
  } catch (error) {
    // Mongoose lanza ValidationError cuando el enum no coincide
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Opción inválida',
        opciones_validas: OPCIONES.map((o) => o.id),
      });
    }
    console.error('Error guardando voto:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
