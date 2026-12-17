
// Build-time Tailwind (see tailwind.config.js). `tailwind.css` is generated
// from `tailwind.source.css` by `npm run css:build` (run automatically by
// `npm run dev` and `npm run build`). Imported before the app so the generated
// preflight and utilities are in the first paint. The old runtime CDN script
// made the game unstyled offline.
import './src/styles/tailwind.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { WindowManagerProvider } from './src/contexts/WindowManagerContext';
import { PersistenceProvider } from './src/contexts/PersistenceContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <PersistenceProvider>
      <WindowManagerProvider>
        <App />
      </WindowManagerProvider>
    </PersistenceProvider>
  </React.StrictMode>
);
