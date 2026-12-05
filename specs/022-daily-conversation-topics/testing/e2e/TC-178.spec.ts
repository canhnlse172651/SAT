import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, historyText, newHv, waitPhase } from './helpers';
import { noV58, playAllRecording } from './v58';

test.afterEach(closeOpened);

test('[022:AC-25.4] TC-178 Trà sữa & cà phê: the goodbye is part of the stage script; no "Ra về", no common closing', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('tra-sua-ca-phe'));
  await waitPhase(page, ['await']);
  const r = await playAllRecording(page);
  for (const t of r.turns) for (const o of t.options) expect(o, 'no "Ra về" option').not.toMatch(/Ra về/);
  await expect(page.getByRole('button', { name: 'Xem tổng kết' })).toBeVisible();
  const h = await historyText(page);
  console.log('[TC-178] history tail', h.slice(-500));
  // nothing after the last stage's line but its "Đã xong chặng 3/3" marker
  const tail = h.split(/Đã xong chặng 3\/3/)[1] ?? '';
  expect(/[一-鿿]/.test(tail), `no closing line after the last stage: "${tail}"`).toBe(false);
  await noV58(page);
  await evidence(page, 'TC-178', 1);
});
