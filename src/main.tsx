import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/zen-dots/400.css';
import './ds';
import './styles/vaxie-tokens.css';
import { VaxieProvider } from './state/vaxieStore';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <VaxieProvider>
      <App />
    </VaxieProvider>
  </React.StrictMode>,
);
