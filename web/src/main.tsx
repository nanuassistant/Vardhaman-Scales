import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App';
import { AppStoreProvider } from './store/AppStore';
import { PrinterProvider } from './store/PrinterProvider';
import './styles.css';
import './royal.css';

// Static hosting (GitHub Pages) cannot serve SPA deep links with a 200 status.
// Hash routing keeps every QR/label/print link on the index page, so a phone
// browser always opens the app instead of an HTTP 404 fallback.
const Router = import.meta.env.PROD ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStoreProvider>
      <PrinterProvider>
        <Router>
          <App />
        </Router>
      </PrinterProvider>
    </AppStoreProvider>
  </StrictMode>,
);
