import { expect, test } from '@playwright/test';
import { DESKTOP, alphaOf, badge, closeOpened, evidence, missionsButton, newHv, openMap, preset, sameHvOtherDevice } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-15.5] TC-079 reduced transparency (and forced colours): the "Nhiệm vụ" button is ≥ 95 % opaque, same place, size and badge', async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  await preset(a.page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(a.page);
  const ref = (await missionsButton(a.page).boundingBox())!;
  for (const [name, o] of [
    ['reduced-transparency', { media: { reducedTransparency: true } }],
    ['forced-colors', { forcedColors: 'active' as const }],
  ] as const) {
    const b = await sameHvOtherDevice(browser, a.ctx, { viewport: DESKTOP, ...o });
    await openMap(b.page);
    const btn = missionsButton(b.page);
    const bg = await btn.evaluate((e) => getComputedStyle(e).backgroundColor);
    const box = (await btn.boundingBox())!;
    console.log(name, bg, JSON.stringify(box));
    expect(alphaOf(bg)).toBeGreaterThanOrEqual(0.95);
    expect(Math.abs(box.x - ref.x)).toBeLessThan(1);
    expect(Math.abs(box.y - ref.y)).toBeLessThan(1);
    expect(Math.round(box.width)).toBe(Math.round(ref.width));
    await expect(badge(b.page)).toHaveAttribute('data-badge', '1');
    await evidence(b.page, 'TC-079', name);
  }
});
