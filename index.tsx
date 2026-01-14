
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
