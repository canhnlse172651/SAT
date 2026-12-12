interface SchedulerWithYield {
  yield?: () => Promise<void>;
}

/**
 * V26-99 P1-2: gives the main thread back (input, paint) and resumes in a later task — `scheduler.yield()` where the
 * browser has it (the continuation keeps its priority), else a `MessageChannel` message (no 4 ms timer clamp).
 */
export function yieldToMain(): Promise<void> {
  const s = (globalThis as { scheduler?: SchedulerWithYield }).scheduler;
  if (s && typeof s.yield === 'function') return s.yield();
  return new Promise<void>((resolve) => {
    if (typeof MessageChannel === 'undefined') {
      setTimeout(resolve, 0);
      return;
    }
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      resolve();
    };
    channel.port2.postMessage(null);
  });
}
