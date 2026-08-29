import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/global.css';
import './styles/markdown.css';
import './styles/editorial.css';
import './styles/motion-v3.css';

const legacyHashPath = window.location.hash.match(/^#(\/.*)$/)?.[1];

if (legacyHashPath) {
  window.history.replaceState(null, '', legacyHashPath);
}

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

root.replaceChildren();
createRoot(root).render(app);
