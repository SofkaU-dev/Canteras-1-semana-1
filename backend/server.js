// Cargamos las variables de entorno PRIMERO, antes de cualquier otra importación
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const encuestasRouter = require('./routes/encuestas');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares ───────────────────────────────────────────────────────────────

// CORS permite que el frontend (en otro puerto) haga requests al backend.
// Sin esto, el browser bloquea las peticiones — un error que vale la pena ver.
app.use(cors());

// express.json() parsea el body de los requests con Content-Type: application/json
// Sin esto, req.body sería undefined en los POST
app.use(express.json());

// ─── Rutas ─────────────────────────────────────────────────────────────────────

// Ruta de salud — el primer punto de contacto con el backend.
// Útil para verificar que el servidor está vivo ANTES de probar la lógica de negocio.
app.get('/health', (req, res) => {
  const estadoMongo =
    mongoose.connection.readyState === 1 ? 'conectado' : 'desconectado';

  res.json({
    servidor: 'OK',
    mongodb: estadoMongo,
    timestamp: new Date().toISOString(),
    entorno: process.env.NODE_ENV,
  });
});

// Encuestas: CRUD de encuestas + votos por encuesta
app.use('/api/encuestas', encuestasRouter);

// ─── Conexión a MongoDB ────────────────────────────────────────────────────────

async function iniciarServidor() {
  try {
    // Mongoose maneja el pool de conexiones automáticamente.
    // La URI viene de .env — nunca hardcodeada en el código.
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // Solo iniciamos el servidor HTTP DESPUÉS de conectar a la BD.
    // Si la BD falla, el servidor no debería estar disponible.
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`🔍 Health check: http://localhost:${PORT}/health`);
      console.log(`📊 API encuestas: http://localhost:${PORT}/api/encuestas`);
    });
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    console.error('¿Está corriendo Docker? → docker-compose up -d');
    process.exit(1); // Salimos con código de error para que el proceso no quede zombie
  }
}

iniciarServidor();
