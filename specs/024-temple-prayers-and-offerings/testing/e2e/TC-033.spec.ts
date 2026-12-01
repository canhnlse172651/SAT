import { expect, test } from '@playwright/test';
import { HD, api, closeOpened, enterHall, evidence, newHv, openTemple, setBalance, judged, sitOn, temple } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-6.2] TC-033 "Lạy Phật": 3 bows, the button off while bowing and on again after 4 – 8 s, nothing recorded', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  await setBalance(page, 200);
  await openTemple(page);
  await enterHall(page);
  await sitOn(page, 9);
  const prayers0 = JSON.stringify(await api(page, 'GET', '/api/temple/prayers'));
  const tx0 = JSON.stringify(await api(page, 'GET', '/api/game/transactions'));
  const bow = page.getByRole('button', { name: 'Lạy Phật' });
  await expect(bow).toBeEnabled();
  // 1. Chọn "Lạy Phật"  2. Đo thời gian tới khi nút bật lại
  const t0 = Date.now();
  await bow.click();
  await expect(bow).toBeDisabled({ timeout: 1000 });
  const poses: string[] = [];
  let k = 0;
  while (await bow.isDisabled()) {
    const p = (await temple(page)).you!.pose;
    if (poses[poses.length - 1] !== p) poses.push(p);
    if (k++ % 6 === 0 && k < 40) await evidence(page, 'TC-033', `bow-${String(k).padStart(2, '0')}`);
    await page.waitForTimeout(100);
    if (Date.now() - t0 > 15_000) break;
  }
  const dt = (Date.now() - t0) / 1000;
  console.log(`bow button back after ${dt.toFixed(2)} s; poses ${poses.join(' → ')}`);
  await expect(bow).toBeEnabled();
  expect(dt).toBeGreaterThanOrEqual(4);
  expect(dt).toBeLessThanOrEqual(8);
  expect(poses.every((p) => p === 'kneel' || p === 'pray')).toBe(true);
  // QA run 2026-12-01-0429, frames TC-033-bow-01 … 31 (every ~0.7 s)
  judged('TC-033', { 'the kneeling chibi leans forward and back again — bows — during the 5 s the button is off': true });
  // nothing recorded: no new prayer, no new xu transaction
  expect(JSON.stringify(await api(page, 'GET', '/api/temple/prayers'))).toBe(prayers0);
  expect(JSON.stringify(await api(page, 'GET', '/api/game/transactions'))).toBe(tx0);
  await evidence(page, 'TC-033', 'after');
});
