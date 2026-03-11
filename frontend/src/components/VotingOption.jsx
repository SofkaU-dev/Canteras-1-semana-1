// Botón para una opción de votación.
// Recibe si ya se votó (yaVote) para deshabilitarse — el estado vive en el padre.
export default function VotingOption({ opcion, onVotar, yaVote, cargando }) {
  const deshabilitado = yaVote || cargando;

  return (
    <button
      onClick={() => onVotar(opcion.id)}
      disabled={deshabilitado}
      style={{
        padding: '14px 28px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: deshabilitado ? 'not-allowed' : 'pointer',
        backgroundColor: yaVote ? '#e2e8f0' : '#4f46e5',
        color: yaVote ? '#94a3b8' : 'white',
        border: 'none',
        borderRadius: '8px',
        width: '100%',
        textAlign: 'left',
        transition: 'background-color 0.2s, transform 0.1s',
        transform: deshabilitado ? 'none' : 'translateY(0)',
      }}
      onMouseEnter={(e) => {
        if (!deshabilitado) e.target.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.target.style.transform = 'translateY(0)';
      }}
    >
      {opcion.label}
    </button>
  );
}
