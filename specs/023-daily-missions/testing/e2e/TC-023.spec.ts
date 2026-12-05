import { expect, test } from '@playwright/test';
import { DESKTOP, alphaOf, badge, closeOpened, evidence, missionsButton, newHv, openMap, openPanel, preset, sameHvOtherDevice } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-4.2] TC-023 3D: a water-drop button like 019\'s round buttons; 2D: an opaque "Nhiệm vụ" button by the balance, same badge, same panel', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  await preset(a.page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  // 1. 3D
  await openMap(a.page);
  const btn = missionsButton(a.page);
  const zoom = a.page.getByRole('button', { name: 'Phóng to' });
  const style = (l: typeof btn) => l.evaluate((e) => { const s = getComputedStyle(e); return { bg: s.backgroundColor, img: s.backgroundImage, blur: s.backdropFilter, w: e.getBoundingClientRect().width, radius: s.borderRadius }; });
  const s3 = await style(btn);
  const sz = await style(zoom);
  console.log('3D missions', JSON.stringify(s3), 'zoom', JSON.stringify(sz));
  expect(await btn.evaluate((e) => e.classList.contains('village-zoom__btn'))).toBe(true);
  expect(s3.blur).toBe(sz.blur);
  expect(s3.bg).toBe(sz.bg);
  expect(alphaOf(s3.bg)).toBeLessThan(0.95);
  await expect(badge(a.page)).toHaveAttribute('data-badge', '1');
  await evidence(a.page, 'TC-023', '3d');
  // 2. 2D (WebGL off)
  const b = await sameHvOtherDevice(browser, a.ctx, { viewport: DESKTOP, noWebGL: true });
  await openMap(b.page);
  const btn2 = missionsButton(b.page);
  await expect(btn2).toBeVisible();
  const s2 = await style(btn2);
  console.log('2D missions', JSON.stringify(s2));
  expect(await btn2.evaluate((e) => e.classList.contains('missions-button--2d'))).toBe(true);
  expect(alphaOf(s2.bg)).toBeGreaterThanOrEqual(0.95);
  const bal = (await b.page.getByText(/^\d[\d.]* xu$/).first().boundingBox())!;
  const bb = (await btn2.boundingBox())!;
  console.log('2D balance', JSON.stringify(bal), 'button', JSON.stringify(bb));
  expect(Math.abs(bb.y - bal.y) < 80 || Math.abs(bb.x - bal.x) < 200).toBe(true);
  await expect(badge(b.page)).toHaveAttribute('data-badge', '1');
  const panel = await openPanel(b.page);
  await expect(panel).toHaveAttribute('data-mode', '2d');
  await expect(panel.locator('.mission-row:not(.mission-row--bonus)')).toHaveCount(3);
  await evidence(b.page, 'TC-023', '2d');
});
