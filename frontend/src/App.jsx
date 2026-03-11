import { useState, useEffect } from 'react';
import { obtenerEncuestas } from './services/api';
import VotingApp from './components/VotingApp';
import PollList from './components/PollList';
import PollAdmin from './components/PollAdmin';

export default function App() {
  const [encuestas, setEncuestas] = useState([]);
  const [encuestaSeleccionada, setEncuestaSeleccionada] = useState(null);
  const [mostrarAdmin, setMostrarAdmin] = useState(false);

  const cargarEncuestas = async () => {
    try {
      const lista = await obtenerEncuestas();
      setEncuestas(lista);
      // Seleccionar la primera automáticamente si no hay ninguna elegida
      if (!encuestaSeleccionada && lista.length > 0) {
        setEncuestaSeleccionada(lista[0]._id);
      }
    } catch (err) {
      console.error('Error cargando encuestas:', err);
    }
  };

  useEffect(() => {
    cargarEncuestas();
  }, []);

  const handleEncuestaCreada = (id) => {
    setMostrarAdmin(false);
    cargarEncuestas().then(() => setEncuestaSeleccionada(id));
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f5f3ff',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        gap: '24px',
        flexWrap: 'wrap',
      }}
    >
      {/* Panel izquierdo: lista de encuestas + admin */}
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '28px',
          width: '280px',
          boxShadow: '0 4px 24px rgba(79, 70, 229, 0.12)',
          marginTop: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#4f46e5' }}>
            Encuestas
          </h2>
          <button
            onClick={() => setMostrarAdmin(!mostrarAdmin)}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid #4f46e5',
              backgroundColor: mostrarAdmin ? '#4f46e5' : 'white',
              color: mostrarAdmin ? 'white' : '#4f46e5',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            {mostrarAdmin ? 'Cancelar' : '+ Nueva'}
          </button>
        </div>

        {mostrarAdmin && (
          <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e5e7eb' }}>
            <PollAdmin onCreada={handleEncuestaCreada} />
          </div>
        )}

        <PollList
          encuestas={encuestas}
          seleccionada={encuestaSeleccionada}
          onSeleccionar={setEncuestaSeleccionada}
        />
      </div>

      {/* Panel derecho: votación */}
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '40px',
          width: '100%',
          maxWidth: '560px',
          boxShadow: '0 4px 24px rgba(79, 70, 229, 0.12)',
          marginTop: '24px',
        }}
      >
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>🗳️</div>
          <h1
            style={{
              fontSize: '28px',
              fontWeight: '800',
              color: '#4f46e5',
              margin: '0 0 8px 0',
            }}
          >
            Canteras — Votación en Vivo
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>
            Sesión 1 · Fundamentos de Software
          </p>
        </div>

        {encuestaSeleccionada ? (
          <VotingApp encuestaId={encuestaSeleccionada} />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
            Crea una encuesta para comenzar →
          </div>
        )}

        <div
          style={{
            marginTop: '32px',
            paddingTop: '20px',
            borderTop: '1px solid #e5e7eb',
            fontSize: '12px',
            color: '#9ca3af',
            textAlign: 'center',
          }}
        >
          Frontend → Backend → MongoDB · Polling cada 3s
        </div>
      </div>
    </div>
  );
}
