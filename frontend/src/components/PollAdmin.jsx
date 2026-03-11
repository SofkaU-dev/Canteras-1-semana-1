import { useState } from 'react';
import { crearEncuesta } from '../services/api';

// PollAdmin: formulario para que el instructor cree una nueva encuesta.
// Permite agregar/quitar opciones dinámicamente antes de guardar.
export default function PollAdmin({ onCreada }) {
  const [pregunta, setPregunta] = useState('');
  const [opciones, setOpciones] = useState([
    { id: 'a', label: '' },
    { id: 'b', label: '' },
  ]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const agregarOpcion = () => {
    const siguiente = String.fromCharCode(97 + opciones.length); // a, b, c...
    setOpciones([...opciones, { id: siguiente, label: '' }]);
  };

  const actualizarOpcion = (index, campo, valor) => {
    const nuevas = opciones.map((o, i) =>
      i === index ? { ...o, [campo]: valor } : o
    );
    setOpciones(nuevas);
  };

  const eliminarOpcion = (index) => {
    if (opciones.length <= 2) return; // mínimo 2
    setOpciones(opciones.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const opcionesValidas = opciones.filter((o) => o.label.trim());
    if (!pregunta.trim()) {
      return setError('La pregunta no puede estar vacía');
    }
    if (opcionesValidas.length < 2) {
      return setError('Se necesitan al menos 2 opciones con texto');
    }

    setGuardando(true);
    try {
      const nueva = await crearEncuesta(pregunta.trim(), opcionesValidas);
      setPregunta('');
      setOpciones([
        { id: 'a', label: '' },
        { id: 'b', label: '' },
      ]);
      onCreada(nueva._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <input
        type="text"
        placeholder="¿Cuál es tu pregunta?"
        value={pregunta}
        onChange={(e) => setPregunta(e.target.value)}
        style={inputStyle}
      />

      {opciones.map((o, i) => (
        <div key={i} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder={`Opción ${i + 1}`}
            value={o.label}
            onChange={(e) => actualizarOpcion(i, 'label', e.target.value)}
            style={{ ...inputStyle, flex: 1 }}
          />
          {opciones.length > 2 && (
            <button
              type="button"
              onClick={() => eliminarOpcion(i)}
              style={btnSecondaryStyle}
            >
              ✕
            </button>
          )}
        </div>
      ))}

      <button type="button" onClick={agregarOpcion} style={btnSecondaryStyle}>
        + Agregar opción
      </button>

      {error && (
        <p style={{ color: '#dc2626', fontSize: '13px', margin: 0 }}>{error}</p>
      )}

      <button type="submit" disabled={guardando} style={btnPrimaryStyle}>
        {guardando ? 'Creando...' : 'Crear encuesta'}
      </button>
    </form>
  );
}

const inputStyle = {
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '14px',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
};

const btnPrimaryStyle = {
  padding: '10px 16px',
  borderRadius: '8px',
  border: 'none',
  backgroundColor: '#4f46e5',
  color: 'white',
  fontWeight: '600',
  fontSize: '14px',
  cursor: 'pointer',
};

const btnSecondaryStyle = {
  padding: '8px 12px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  backgroundColor: 'white',
  color: '#374151',
  fontSize: '13px',
  cursor: 'pointer',
};
