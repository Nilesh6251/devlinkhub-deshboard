import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { reportDevVitals } from './lib/vitals';
import '@fontsource-variable/inter';
import './index.css';
import './hosting/hosting.css';
import './hosting/forms.css';
import './hosting/responsive.css';

reportDevVitals();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
