import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, anchors, closeOpened, evidence, hvOf, newHv, newWorkspace, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-1.2] TC-002 the same S31 content for an HV without a class and an HV of workspace B', async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  const gvB = await newWorkspace(browser);
  const b = await hvOf(browser, gvB.page, { viewport: DESKTOP });
  const seen: string[][] = [];
  for (const [k, hv] of [a, b].entries()) {
    const page = hv.page;
    // 1. Ngân hàng & bưu điện, stage 1.
    await page.goto(TOPIC('ngan-hang-buu-dien'));
    await expect(page.getByRole('heading', { level: 1, name: 'Ngân hàng & bưu điện · 银行和邮局 yínháng hé yóujú' })).toBeVisible();
    await waitPhase(page, ['await']);
    const head = (await page.locator('.story-panel').last().innerText()).replace(/\s+/g, ' ');
    await playStage(page);
    await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
    const hist = (await page.locator('.story-history').innerText()).replace(/\s+/g, ' ');
    // 2. Sân bay.
    await page.goto(TOPIC('san-bay'));
    await expect(page.getByRole('heading', { level: 1, name: 'Sân bay · 机场 jīchǎng' })).toBeVisible();
    await waitPhase(page, ['await']);
    const air = (await page.locator('.story-panel').last().innerText()).replace(/\s+/g, ' ');
    const st = await story(page);
    const who = Object.keys(await anchors(page)).sort().join(',');
    seen.push([head, hist, air, String(st.stage), who]);
    await evidence(page, 'TC-002', k + 1);
  }
  expect(seen[1]).toEqual(seen[0]);
});
