import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';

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

