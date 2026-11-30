import { expect, test } from '@playwright/test';
import { DESKTOP, api, call, closeOpened, newHv, openTopic, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.7] [022:AC-19.8] TC-203 a run of yesterday is not continued; its next stage is refused', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const id = await stagesViaApi(page, 'khach-san', 1);
  try {
    // 1. One day later.
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 86_400_000 });
    // 2. GET the story.
    const p = await api(page, 'GET', '/api/conversation/story?topic=khach-san');
    expect(p.today).toBe(0);
    expect(p.run).toBeNull();
    // 3. Stage 2 of the old run.
    const r = await call(page, 'POST', '/api/conversation/story/stages', { topic: 'khach-san', runId: id, stage: 2, mistakes: 0 });
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe('CONFLICT');
    // S31 opens at "Chặng 1/5" again.
    await openTopic(page, 'khach-san');
    await expect(page.getByText('Chặng 1/5', { exact: true })).toBeVisible();
    await expect(page.getByText(/Tiếp tục từ chặng/)).toHaveCount(0);
  } finally {
    await call(page, 'DELETE', '/api/dev/clock');
  }
});
