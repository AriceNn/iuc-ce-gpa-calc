import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import './index.css';
import App from './App';
import { PROGRAM_IDS } from './data/programRegistry';
import { importAccountData, importLegacy } from './lib/storage';

importAccountData(PROGRAM_IDS);
importLegacy(PROGRAM_IDS);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('Çevrimdışı mod kurulamadı:', err));
  });
}
