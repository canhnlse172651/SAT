import { useToastStore } from '../toast/toast-store';
import { reportAppEvent } from './app-events';
import { usePwaStore } from './pwa-store';

export const INSTALLED_MESSAGE =
  'Đã cài ứng dụng SAT. Bạn có thể mở SAT từ màn hình chính hoặc danh sách ứng dụng.';
const REFUSED_MESSAGE = 'Trình duyệt chưa cho phép cài SAT lúc này. Bạn có thể thử lại sau.';

/**
 * "Cài ứng dụng" with a browser offer: open the browser's own install dialog at once (025 AC-3.1). An offer can be shown
 * only once, so the button hides until the browser offers again (AC-3.3); "installed" is reported by the browser's
 * `appinstalled` (pwa-init.ts, AC-3.2); a refusal hides the button with a notice (AC-3.4).
 */
export async function installFromPrompt(): Promise<void> {
  const { prompt, withdraw } = usePwaStore.getState();
  if (!prompt) return;
  withdraw();
  try {
    await prompt.prompt();
  } catch {
    reportAppEvent({ kind: 'install-prompt', outcome: 'failed' });
    useToastStore.getState().push(REFUSED_MESSAGE, 'warn');
    return;
  }
  const choice = await prompt.userChoice.catch(() => ({ outcome: 'dismissed' as const }));
  reportAppEvent({ kind: 'install-prompt', outcome: choice.outcome });
}

/** iPhone / iPad: open the guide "Cài SAT lên màn hình chính" instead (REQ-4) and count it (NFR-8). */
export function openIosGuide(): void {
  usePwaStore.getState().openGuide();
  reportAppEvent({ kind: 'ios-guide' });
}
