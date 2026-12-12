import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-27.6] [022:AC-27.4] TC-224 progress of 8.2 kept, counted for neither story; Sân bay has no situations', async ({ browser }) => {
  const { page } = await newHv(browser);
  // 1. Situation 8.2 completed with 1 mistake.
  await api(page, 'POST', '/api/conversation/progress/ga-tau-san-bay-2', { mistakes: 1 });
  // 2. GET progress.
  const prog = await api(page, 'GET', '/api/conversation/progress');
  const row = (prog.situations as { id: string; best: number }[]).find((s) => s.id === 'ga-tau-san-bay-2');
  expect(row, JSON.stringify(prog)).toBeTruthy();
  expect(row!.best).toBe(1);
  // 3. Neither story counts it.
  for (const t of ['san-bay', 'ga-tau-san-bay']) {
    const s = await api(page, 'GET', `/api/conversation/story?topic=${t}`);
    expect(s.completed, t).toBe(false);
    expect(s.today, t).toBe(0);
  }
  // 4. Topic 9 has no situation of its own.
  const r = await call(page, 'POST', '/api/conversation/progress/san-bay-1', { mistakes: 0 });
  expect(r.status).toBe(404);
  expect(r.body.error.code).toBe('NOT_FOUND');
});
