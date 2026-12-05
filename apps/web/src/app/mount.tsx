import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../App';

/** Second boot task: React, the router and the shells, rendered into `#root`. */
export function mountApp(root: Element): void {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
