import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { validateEnv } from './utils/env';

// Validate environment variables at startup
try {
  validateEnv();
} catch (error) {
  console.error('Environment validation failed:', error);
  // In development, show a helpful error message
  if (import.meta.env && import.meta.env.DEV) {
    document.body.innerHTML = `
      <div style="font-family: system-ui; padding: 2rem; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #dc2626;">⚠️ Configuration Error</h1>
        <p style="color: #374151;">The application could not start because required environment variables are missing.</p>
        <pre style="background: #f3f4f6; padding: 1rem; border-radius: 0.5rem; overflow-x: auto;">${error instanceof Error ? error.message : String(error)}</pre>
        <p style="color: #6b7280; font-size: 0.875rem;">After fixing the configuration, refresh the page to continue.</p>
      </div>
    `;
    throw error;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
