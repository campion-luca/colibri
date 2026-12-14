import '@fontsource-variable/inter';
import '@fontsource-variable/newsreader';
import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Root } from './app/Root.tsx';
import { removeColibriData } from './data/cleanup.ts';

removeColibriData();

const root = document.getElementById('root');
if (!root) throw new Error('#root non trovato');

createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
