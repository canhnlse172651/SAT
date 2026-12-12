import { bootInTasks } from './app/boot';
import { startScreenAtBoot } from './app/boot-screen';
import { loadFonts } from './lib/fonts';
import { importWithRetry } from './lib/load-with-retry';
import './styles/index.css';

// 019 NFR-1: a heavy screen opened at its address (S26) starts its own files now, not after session, router and React
startScreenAtBoot(location.pathname);
loadFonts();

const root = document.getElementById('root');
if (!root) throw new Error('#root element is missing from index.html');

// V26-99 round 2: the start-up code is evaluated in separate tasks instead of one long task — first the services
// (025 installable app, the session request; zod and the API client), then the router with the shells (it starts
// loading the first screen's code), then React DOM, which renders. Their files are fetched at once with the page
// (modulepreload links written into index.html by vite.config.ts), only evaluated later.
void bootInTasks([
  async () => (await importWithRetry(() => import('./app/start'))).startServices(),
  async () => {
    await importWithRetry(() => import('./app/router'));
  },
  async () => (await importWithRetry(() => import('./app/mount'))).mountApp(root),
]);
