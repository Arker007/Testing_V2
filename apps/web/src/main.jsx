import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.jsx'
import { initWebVitals } from './shared/utils/webVitals'

if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

const scheduleIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 250));
scheduleIdle(() => {
  initWebVitals(import.meta.env.VITE_DEBUG_VITALS === 'true' ? (m) => console.info('[WebVitals]', m) : undefined);
});
