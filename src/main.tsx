import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/abril-fatface/latin.css';
import '@fontsource-variable/figtree/wght.css';
import './style.css';
import { App } from './App';

// HTML dah siap ditulis masa build (seo.ts), React cuma sambung.
ReactDOM.hydrateRoot(
  document.getElementById('root')!,
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
