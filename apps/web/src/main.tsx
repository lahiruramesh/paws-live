import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

// Expose API base for shared-logic hooks
(window as any).__PAWSLIVE_API_BASE__ = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

const root = document.getElementById('root')!;
createRoot(root).render(<React.StrictMode><App /></React.StrictMode>);
