import { createRoot } from 'react-dom/client';

import { setBaseUrl } from '@workspace/api-client-react';
import App from './App';
import { API_BASE } from './lib/api-base';

import './index.css';

// Generated API hooks call relative "/api/..." paths; send them to the Render API.
setBaseUrl(API_BASE || null);

createRoot(document.getElementById('root')!).render(<App />);
