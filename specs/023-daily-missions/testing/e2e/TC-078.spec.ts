import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, notice, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

const motion = (sel: string) => (els: Element[]) =>
  els.map((e) => {
    const all = [e, ...Array.from(e.querySelectorAll('*'))];
    return all
      .map((x) => getComputedStyle(x))
      .filter((s) => (s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.01) || s.transitionDuration.split(',').some((d) => parseFloat(d) > 0.01))
      .map((s) => `${sel}: ${s.animationName}/${s.animationDuration}/${s.transitionProperty}:${s.transitionDuration}`);
  }).flat();

test('[023:AC-15.4] TC-078 reduced motion: badge, box, panel and notice have no animation / transition', async ({ browser }) => {
  test.setTimeout(150_000);
  // V26-96: the 3D map (no 2D version); under reduced motion "Đi tới" puts the chibi at the bridge at once
  const { page } = await newHv(browser, { viewport: DESKTOP, reducedMotion: 'reduce' });
  await preset(page, ['bridge', 'temple', 'run-1'], [0, 0, 0], false);
  await openMap(page, { keepBox: true });
  const found: string[] = [];
  const box = page.locator('.missions-box');
  await expect(box).toBeVisible({ timeout: 8000 });
  found.push(...(await page.locator('.missions-box__backdrop').evaluateAll(motion('box'))));
  found.push(...(await page.locator('.missions-button').evaluateAll(motion('button+badge'))));
  await box.getByRole('button', { name: 'Để sau' }).click();
  await openPanel(page);
  found.push(...(await page.locator('.missions-panel').evaluateAll(motion('panel'))));
  // a notice: the bridge reached through "Đi tới" with the panel closed
  await row(page, 'bridge').getByRole('button', { name: 'Đi tới' }).click();
  await expect(notice(page)).toBeVisible({ timeout: 5000 });
  found.push(...(await page.locator('.mission-notice').evaluateAll(motion('notice'))));
  await evidence(page, 'TC-078', 1);
  console.log(found.join('\n') || 'no animation / transition');
  expect(found).toEqual([]);
});
