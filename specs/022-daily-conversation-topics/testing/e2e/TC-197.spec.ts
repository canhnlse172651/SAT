import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, runId } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.2] [022:AC-19.7] TC-197 hotel stages 1 – 5 through the API; airport and station have their own stories', async ({ browser }) => {
  const { page } = await newHv(browser);
  const id = runId();
  // 1 – 2. stage 1 … 5.
  for (let s = 1; s <= 5; s++) {
    const r = await api(page, 'POST', '/api/conversation/story/stages', { topic: 'khach-san', runId: id, stage: s, mistakes: 0 });
    expect(r.today, `stage ${s}`).toBe(s);
    if (s < 5) expect(r.completed).toBe(false);
    else {
      expect(r.completed).toBe(true);
      expect(r.run).toBeNull();
    }
  }
  // 3. GET stories: 9 topics, khach-san today 5.
  const all = await api(page, 'GET', '/api/conversation/stories');
  expect(all.items).toHaveLength(9);
  expect(all.items.find((i: { topic: string }) => i.topic === 'khach-san').today).toBe(5);
  // 4. The airport and the station: their own stories.
  for (const t of ['san-bay', 'ga-tau-san-bay']) {
    const p = await api(page, 'GET', `/api/conversation/story?topic=${t}`);
    expect(p.today, t).toBe(0);
    expect(p.run, t).toBeNull();
  }
});
