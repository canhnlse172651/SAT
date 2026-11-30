import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-27.4] TC-204 per-situation progress of khach-san-1 is kept and not mapped to the hotel story', async ({ browser }) => {
  const { page } = await newHv(browser);
  // Precondition: situation khach-san-1 completed (S30, before the switch).
  await api(page, 'POST', '/api/conversation/progress/khach-san-1', { mistakes: 2 });
  // 1. GET progress.
  const prog = await api(page, 'GET', '/api/conversation/progress');
  const text = JSON.stringify(prog);
  expect(text).toContain('khach-san-1');
  const items: { situationId?: string; id?: string; best?: number; completedAt?: string }[] = prog.situations;
  const row = items.find((i) => (i.situationId ?? i.id) === 'khach-san-1');
  expect(row, text).toBeTruthy();
  expect(row!.best).toBe(2);
  // 2. GET the hotel story.
  const s = await api(page, 'GET', '/api/conversation/story?topic=khach-san');
  expect(s.completed).toBe(false);
  expect(s.today).toBe(0);
});
