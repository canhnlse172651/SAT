import { usePwaStore } from './pwa-store';

/** "Cài ứng dụng" with a browser offer: open the browser's own install dialog (025 REQ-3). */
export async function installFromPrompt(): Promise<void> {
  const { prompt, withdraw } = usePwaStore.getState();
  if (!prompt) return;
  withdraw(); // an offer can be shown once; the browser sends a new one if installing is still possible
  await prompt.prompt();
  await prompt.userChoice;
}
