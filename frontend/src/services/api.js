// Esta es la ÚNICA frontera de red del frontend.
// Todo lo que sale o entra del servidor pasa por aquí.

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Obtiene la lista de todas las encuestas con sus totales de votos.
// Devuelve: [{ _id, pregunta, opciones, activa, totalVotos, createdAt }]
export async function obtenerEncuestas() {
  const respuesta = await fetch(`${API_URL}/api/encuestas`);
  if (!respuesta.ok) throw new Error(`Error del servidor: ${respuesta.status}`);
  return respuesta.json();
}

// Crea una nueva encuesta.
// Body: { pregunta: string, opciones: [{ id, label }] }
export async function crearEncuesta(pregunta, opciones) {
  const respuesta = await fetch(`${API_URL}/api/encuestas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pregunta, opciones }),
  });
  if (!respuesta.ok) {
    const error = await respuesta.json();
    throw new Error(error.error || 'Error al crear encuesta');
  }
  return respuesta.json();
}

// Obtiene los resultados de una encuesta específica.
// Devuelve: { pregunta, opciones: [{ id, label, votos }], total }
export async function obtenerEncuesta(id) {
  const respuesta = await fetch(`${API_URL}/api/encuestas/${id}`);
  if (!respuesta.ok) throw new Error(`Error del servidor: ${respuesta.status}`);
  return respuesta.json();
}

// Registra un voto en una encuesta específica.
// opcion: el id de la opción elegida (e.g. "frontend")
export async function registrarVoto(id, opcion) {
  const respuesta = await fetch(`${API_URL}/api/encuestas/${id}/votos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ opcion }),
  });
  if (!respuesta.ok) {
    const error = await respuesta.json();
    throw new Error(error.error || 'Error al registrar voto');
  }
  return respuesta.json();
}
