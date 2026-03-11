// PollList muestra las encuestas disponibles y permite al instructor seleccionar
// cuál está activa en pantalla.
export default function PollList({ encuestas, seleccionada, onSeleccionar }) {
  if (!encuestas || encuestas.length === 0) {
    return (
      <p style={{ color: '#9ca3af', fontSize: '14px', textAlign: 'center' }}>
        No hay encuestas todavía. Crea una abajo.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {encuestas.map((e) => {
        const activa = seleccionada === e._id;
        return (
          <button
            key={e._id}
            onClick={() => onSeleccionar(e._id)}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: activa ? '2px solid #4f46e5' : '2px solid #e5e7eb',
              backgroundColor: activa ? '#ede9fe' : 'white',
              color: activa ? '#4f46e5' : '#374151',
              fontWeight: activa ? '700' : '400',
              cursor: 'pointer',
              textAlign: 'left',
              fontSize: '14px',
            }}
          >
            <span style={{ display: 'block', marginBottom: '2px' }}>
              {e.pregunta}
            </span>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>
              {e.totalVotos} {e.totalVotos === 1 ? 'voto' : 'votos'} ·{' '}
              {e.opciones.length} opciones
            </span>
          </button>
        );
      })}
    </div>
  );
}
