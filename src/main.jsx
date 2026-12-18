import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { initAmplify } from './services/amplifyClient';
import App from './App';

initAmplify();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
