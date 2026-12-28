import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { createTaskStore } from './services/taskStore.js';
import './index.css';

const store = createTaskStore(() => window.localStorage);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App store={store} />
  </StrictMode>,
);
