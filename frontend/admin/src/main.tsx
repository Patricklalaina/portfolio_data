import { createRoot } from 'react-dom/client';

import { setBaseUrl } from '@workspace/api-client-react';
import App from './App';
import { API_BASE } from './lib/api-base';

import './index.css';

// GitHub Pages deep-link fallback: 404.html redirects /admin/<path> to
// /admin/?p=<path>. Restore the real path before the router reads it.
{
  const restored = new URLSearchParams(window.location.search).get('p');
  if (restored && restored.startsWith('/') && !restored.startsWith('//')) {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    window.history.replaceState(null, '', base + restored + window.location.hash);
  }
}

// Generated API hooks call relative "/api/..." paths; send them to the Render API.
setBaseUrl(API_BASE || null);

createRoot(document.getElementById('root')!).render(<App />);
