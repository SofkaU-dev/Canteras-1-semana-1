import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// main.jsx es el punto de entrada de React.
// Su único trabajo es "montar" la app en el DOM — conectar React con el HTML.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
