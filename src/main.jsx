/**
 * main.jsx
 *
 * Entry point for Osaka Sky Watch application
 * Mounts the React app to the DOM
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import App from './App.jsx';

// Initialize i18n (must be imported before App)
import './i18n';

// Render the application
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
);
