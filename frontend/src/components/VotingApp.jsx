import { useState, useEffect } from 'react';
import { obtenerEncuesta, registrarVoto } from '../services/api';
import VotingOption from './VotingOption';
import ResultsBar from './ResultsBar';

// Intervalo de polling en milisegundos.
const INTERVALO_POLLING_MS = 3000;

// encuestaId como prop — cada encuesta guarda su propio voto en localStorage
export default function VotingApp({ encuestaId }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  // La clave incluye el id para que cada encuesta sea independiente por browser
  const storageKey = `canteras_voto_${encuestaId}`;
  const [miVoto, setMiVoto] = useState(
    () => localStorage.getItem(storageKey) || null
  );

  const cargarVotos = async () => {
    try {
      const resultado = await obtenerEncuesta(encuestaId);
      setDatos(resultado);
      setError(null);
    } catch (err) {
      setError('No se pudo conectar al servidor. ¿Está corriendo el backend?');
    }
  };

  // Reiniciamos el polling cada vez que cambia la encuesta seleccionada
  useEffect(() => {
    setDatos(null);
    setMiVoto(localStorage.getItem(storageKey) || null);
    cargarVotos();

    const intervalo = setInterval(cargarVotos, INTERVALO_POLLING_MS);
    return () => clearInterval(intervalo);
  }, [encuestaId]);

  const handleVotar = async (opcion) => {
    if (miVoto || cargando) return;

    setCargando(true);
    try {
      await registrarVoto(encuestaId, opcion);
      localStorage.setItem(storageKey, opcion);
      setMiVoto(opcion);
      await cargarVotos();
    } catch (err) {
      setError('Error al registrar el voto. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#dc2626' }}>
        <p style={{ fontSize: '18px' }}>⚠️ {error}</p>
        <button
          onClick={cargarVotos}
          style={{
            marginTop: '16px',
            padding: '10px 20px',
            cursor: 'pointer',
            backgroundColor: '#4f46e5',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
          }}
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!datos) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        Cargando encuesta...
      </div>
    );
  }

  return (
    <div>
      <h2
        style={{
          fontSize: '22px',
          fontWeight: '700',
          color: '#1e1b4b',
          marginBottom: '24px',
          lineHeight: '1.4',
        }}
      >
        {datos.pregunta}
      </h2>

      {!miVoto && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '32px',
          }}
        >
          {datos.opciones.map((opcion) => (
            <VotingOption
              key={opcion.id}
              opcion={opcion}
              onVotar={handleVotar}
              yaVote={!!miVoto}
              cargando={cargando}
            />
          ))}
        </div>
      )}

      {miVoto && (
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: '#ede9fe',
            borderRadius: '8px',
            color: '#4f46e5',
            fontWeight: '600',
            marginBottom: '24px',
          }}
        >
          ✅ Tu voto fue registrado. Actualizando resultados cada 3 segundos...
        </div>
      )}

      <div>
        <h3
          style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#6b7280',
            marginBottom: '16px',
          }}
        >
          Resultados — {datos.total} {datos.total === 1 ? 'voto' : 'votos'} en total
        </h3>

        {datos.opciones.map((opcion) => (
          <ResultsBar
            key={opcion.id}
            opcion={opcion}
            total={datos.total}
            esVotada={miVoto === opcion.id}
          />
        ))}
      </div>
    </div>
  );
}
