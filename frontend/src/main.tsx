import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { warmHomepageCatalog } from './services/homepageCatalog';
import { API_BASE_URL } from './services/apiConfig';
import './style.css';

if (!API_BASE_URL.startsWith('/')) {
  const apiOrigin = new URL(API_BASE_URL).origin;
  if (!document.head.querySelector(`link[rel="preconnect"][href="${apiOrigin}"]`)) {
    const preconnect = document.createElement('link');
    preconnect.rel = 'preconnect';
    preconnect.href = apiOrigin;
    preconnect.crossOrigin = 'anonymous';
    document.head.appendChild(preconnect);
  }
}

const rootElement = document.getElementById('root') as HTMLElement;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

const shouldHydrate =
  rootElement.dataset.prerendered === 'true' &&
  rootElement.hasChildNodes() &&
  window.location.pathname === '/';

if (shouldHydrate) {
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  if (rootElement.dataset.prerendered === 'true') {
    rootElement.innerHTML = '';
    delete rootElement.dataset.prerendered;
  }
  ReactDOM.createRoot(rootElement).render(app);
}

// Start the storefront catalog request during app boot, not after the home
// sections finish mounting. A session snapshot is restored before it refreshes.
warmHomepageCatalog();

