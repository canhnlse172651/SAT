import { expect, test } from '@playwright/test';
import { HD, api, clearBots, closeOpened, inHall, evidence, judged, newHv, openTemple, panelButtons, panelLine, prayerBox, temple } from './helpers';

let hv: Awaited<ReturnType<typeof newHv>> | null = null;
test.afterEach(async () => {
  if (hv) await clearBots(hv.page);
  await closeOpened();
});

test('[024:AC-6.7] TC-038 all 24 cushions taken: practise standing, "Ngồi vào bồ đoàn" off', async ({ browser }) => {
  test.setTimeout(120_000);
  hv = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  const { page } = hv;
  await api(page, 'POST', '/api/dev/temple/bots', { count: 24, seated: 24 });
  await openTemple(page);
  // 1. Mở S32 (đứng trong "Chánh điện" — V26-101)
  await inHall(page);
  await expect(page.locator('.temple-panel__line')).toHaveText(
    'Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng.',
  );
  const buttons = await panelButtons(page);
  console.log('line', await panelLine(page), 'buttons', JSON.stringify(buttons));
  for (const b of ['Lạy Phật', 'Cầu nguyện', 'Cúng dường', 'Ngồi vào bồ đoàn']) expect(buttons).toContain(b);
  // V26-101: no "Ra sân chùa"
  expect(buttons).not.toContain('Ra sân chùa');
  const bar = page.locator('.temple-panel__buttons');
  await expect(bar.getByRole('button', { name: 'Ngồi vào bồ đoàn' })).toBeDisabled();
  await evidence(page, 'TC-038', 1);
  // 2. "Lạy Phật": đứng chắp tay lạy 3 lạy
  const bow = bar.getByRole('button', { name: 'Lạy Phật' });
  const t0 = Date.now();
  await bow.click();
  const poses: string[] = [];
  let k = 0;
  while (Date.now() - t0 < 12_000) {
    const p = (await temple(page)).you!.pose;
    if (poses[poses.length - 1] !== p) poses.push(p);
    if (k++ % 8 === 0) await evidence(page, 'TC-038', `bow-${String(k).padStart(2, '0')}`);
    if (Date.now() - t0 > 1500 && (await bow.isEnabled())) break;
    await page.waitForTimeout(100);
  }
  const dt = (Date.now() - t0) / 1000;
  console.log('poses', poses.join(' → '), 'button back after', dt.toFixed(2), 's');
  expect(poses).toContain('pray');
  expect(poses).not.toContain('kneel');
  expect(dt).toBeGreaterThanOrEqual(4);
  expect(dt).toBeLessThanOrEqual(8);
  // QA run 2026-12-01-0429, frames TC-038-bow-*
  judged('TC-038', { 'the standing chibi joins its hands and bows (3 bows) while the button is off': true });
  // 3. "Cầu nguyện"
  await bar.getByRole('button', { name: 'Cầu nguyện' }).click();
  await expect(prayerBox(page)).toBeVisible();
  await evidence(page, 'TC-038', 2);
});
