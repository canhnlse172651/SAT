import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, hvOf, newHv, newWorkspace, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-1.2] TC-129 the restaurant story is the same for an HV without a class and an HV of workspace B', async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  const gvB = await newWorkspace(browser);
  const b = await hvOf(browser, gvB.page, { viewport: DESKTOP });
  const seen: string[][] = [];
  for (const [k, hv] of [a, b].entries()) {
    const page = hv.page;
    await page.goto('/giai-tri/nha-hang');
    await expect(page.getByRole('heading', { level: 1, name: 'Nhà hàng · 餐厅 cāntīng' })).toBeVisible();
    await waitPhase(page, ['await']);
    const head = (await page.locator('.story-panel').last().innerText()).replace(/\s+/g, ' ');
    const who = Object.keys(await anchors(page)).sort().join(',');
    await playStage(page);
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
    const hist = (await page.locator('.story-history').innerText()).replace(/\s+/g, ' ');
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
    await waitPhase(page, ['await'], 90_000);
    const next = (await page.locator('.story-panel').last().innerText()).replace(/\s+/g, ' ');
    seen.push([head, who, hist, next, String((await story(page)).stage)]);
    await evidence(page, 'TC-129', k + 1);
  }
  expect(seen[1]).toEqual(seen[0]);
});
