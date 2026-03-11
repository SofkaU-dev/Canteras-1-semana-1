// Barra visual que muestra el porcentaje de votos de una opción.
// La animación de CSS transition hace que los cambios se vean suaves.
export default function ResultsBar({ opcion, total, esVotada }) {
  // Calculamos el porcentaje aquí, no en el padre, para mantener la lógica visual aquí
  const porcentaje = total > 0 ? Math.round((opcion.votos / total) * 100) : 0;

  return (
    <div style={{ marginBottom: '16px' }}>
      {/* Encabezado con nombre y conteo */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '6px',
          fontSize: '14px',
          fontWeight: esVotada ? '700' : '400',
          color: esVotada ? '#4f46e5' : '#374151',
        }}
      >
        <span>
          {esVotada ? '✓ ' : ''}
          {opcion.label}
        </span>
        <span>
          {opcion.votos} votos ({porcentaje}%)
        </span>
      </div>

      {/* Contenedor de la barra */}
      <div
        style={{
          height: '24px',
          backgroundColor: '#e5e7eb',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        {/* La barra rellena — transition hace la animación automáticamente */}
        <div
          style={{
            height: '100%',
            width: `${porcentaje}%`,
            backgroundColor: esVotada ? '#4f46e5' : '#818cf8',
            borderRadius: '12px',
            // transition es lo que hace que la barra "crezca" visualmente
            // en lugar de saltar de golpe cuando llegan nuevos votos
            transition: 'width 0.5s ease-in-out',
          }}
        />
      </div>
    </div>
  );
}
