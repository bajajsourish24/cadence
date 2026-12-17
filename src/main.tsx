import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@/styles/globals.css';
import { App } from '@/app/App';
import { registerSW } from 'virtual:pwa-register';
import { startCloud } from '@/store/cloud';

registerSW({ immediate: true });
startCloud();

if (import.meta.env.DEV) {
  // Handy for debugging in the console: __cadence.getState()
  void import('@/store').then(({ useStore }) => Object.assign(window, { __cadence: useStore }));
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
