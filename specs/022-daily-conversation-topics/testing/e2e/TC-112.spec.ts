/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, newHv, runId, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-18.4] [022:AC-18.5] TC-112 TC-113 "Bắt đầu lại từ đầu?" — "Hủy" keeps, "Bắt đầu lại" starts a new run; no question with nothing to lose; best kept', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // TC-113 precondition: completed once with 2 mistakes, then stages 1 – 2 of a new run
  const done = runId();
  for (let s = 1; s <= 5; s++) await api(page, 'POST', '/api/conversation/story/stages', { topic: 'nha-hang', runId: done, stage: s, mistakes: s === 2 ? 2 : 0 });
  await stagesViaApi(page, 'nha-hang', 2);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  expect((await story(page)).stage).toBe(3);
  // TC-112
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog')).first();
  await expect(dlg.getByText('Bắt đầu lại từ đầu?')).toBeVisible();
  await expect(dlg.getByText('Các chặng đã học trong lần này sẽ không được tính nữa.')).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Bắt đầu lại', exact: true })).toBeVisible();
  await evidence(page, 'TC-112', 1);
  await dlg.getByRole('button', { name: 'Hủy' }).click();
  await expect(dlg).toHaveCount(0);
  expect((await story(page)).stage).toBe(3);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).first().getByRole('button', { name: 'Bắt đầu lại', exact: true }).click();
  // test case (V26-97): the new run shows at once — marker and bottom panel of stage 1 ≤ 0,5 s after the choice
  const tChoice = Date.now();
  await expect(page.locator('.story-marker')).toHaveCount(1, { timeout: 3000 });
  await expect(page.locator('.story-panel__head').last()).toContainText('Chặng 1/5', { timeout: 3000 });
  const shownMs = Date.now() - tChoice;
  console.log('[TC-113] new run shown after', shownMs, 'ms');
  expect(shownMs, 'stage 1 shown ≤ 0,5 s').toBeLessThanOrEqual(500);
  await waitPhase(page, ['await']);
  let st = await story(page);
  expect(st.stage).toBe(1);
  expect(st.at).toBe('door');
  // TC-113 step 2: nothing answered → restarts at once without a question
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  await expect(page.getByText('Bắt đầu lại từ đầu?')).toHaveCount(0);
  await waitPhase(page, ['await']);
  st = await story(page);
  expect(st.stage).toBe(1);
  const r = await api(page, 'GET', '/api/conversation/story?topic=nha-hang');
  console.log('[TC-113]', JSON.stringify(r));
  expect(r.completed).toBe(true);
  expect(r.best).toBe(2);
  expect(r.run === null || (r.run.stages ?? []).length === 0).toBe(true);
  await evidence(page, 'TC-113', 1);
});

test('[022:AC-18.5] TC-113 (lần 2) "Bắt đầu lại" with the restart answer delayed 3 s, page closed at once: reopening is a new run "Chặng 1/5"', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page, ctx } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'nha-hang', 2);
  await page.route('**/api/conversation/story/restart', async (r) => {
    await new Promise((res) => setTimeout(res, 3000));
    await r.continue().catch(() => undefined);
  });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  expect((await story(page)).stage).toBe(3);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).first().getByRole('button', { name: 'Bắt đầu lại', exact: true }).click();
  await page.close();
  const p2 = await ctx.newPage();
  await p2.waitForTimeout(4000);
  await p2.goto('/giai-tri/nha-hang');
  await waitPhase(p2, ['await'], 60_000);
  const st = await story(p2);
  console.log('[TC-113] lần 2 reopened', JSON.stringify({ stage: st.stage, done: st.done }));
  await expect(p2.getByText('Chặng 1/5').first()).toBeVisible();
  expect(await p2.getByText(/Tiếp tục từ chặng 3\/5/).count()).toBe(0);
  expect(st.stage).toBe(1);
  await evidence(p2, 'TC-113', 2);
});
