import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import Scanner from './services/scanner.tsx';
import './App.css'

// Query-Parameter prüfen
const params = new URLSearchParams(window.location.search);
const isScanner = params.get('scanner') === 'true';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isScanner ? <Scanner /> : <App />}
  </StrictMode>,
)