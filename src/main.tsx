import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { reportDevVitals } from './lib/vitals';
import './index.css';

reportDevVitals();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
