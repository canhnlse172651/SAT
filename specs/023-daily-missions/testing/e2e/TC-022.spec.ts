import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, missionsButton, openMap, seedHv } from './helpers';

test.afterEach(closeOpened);

for (const vp of [DESKTOP, PHONE]) {
  test(`[023:AC-4.1] TC-022 round 48 px "Nhiệm vụ" button at the right edge under the balance and "Lịch sử xu", no overlap, tip "Nhiệm vụ" (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await seedHv(browser, 1, { viewport: vp });
    await openMap(page);
    const btn = missionsButton(page);
    await expect(btn).toBeVisible();
    const b = (await btn.boundingBox())!;
    const hist = (await page.getByRole('button', { name: 'Lịch sử xu' }).boundingBox())!;
    const radius = await btn.evaluate((e) => getComputedStyle(e).borderRadius);
    console.log('button', JSON.stringify(b), 'history', JSON.stringify(hist), 'radius', radius);
    expect(Math.round(b.width)).toBe(48);
    expect(Math.round(b.height)).toBe(48);
    expect(parseFloat(radius)).toBeGreaterThanOrEqual(24);
    expect(vp.width - (b.x + b.width)).toBeLessThanOrEqual(24);
    expect(b.y).toBeGreaterThanOrEqual(hist.y + hist.height - 1);
    expect(b.y - (hist.y + hist.height)).toBeLessThanOrEqual(24);
    // no overlap with any other visible button of S26
    const others = await page.locator('button:visible').evaluateAll((els) =>
      els
        .filter((e) => !e.classList.contains('missions-button') && !e.closest('.village-label') && !e.closest('[data-item]'))
        .map((e) => ({ n: e.getAttribute('aria-label') ?? (e as HTMLElement).innerText.trim(), r: e.getBoundingClientRect().toJSON() })),
    );
    for (const o of others) {
      const r = o.r as DOMRect;
      const overlap = !(r.x + r.width <= b.x || b.x + b.width <= r.x || r.y + r.height <= b.y || b.y + b.height <= r.y);
      expect(overlap, `overlaps "${o.n}"`).toBe(false);
    }
    // the tip "Nhiệm vụ" on hover and on keyboard focus
    await btn.hover();
    const tip = btn.locator('.missions-button__tip');
    await expect(tip).toHaveText('Nhiệm vụ');
    await expect(tip).toBeVisible();
    await evidence(page, 'TC-022', `${vp.width}-hover`);
    await page.mouse.move(5, vp.height / 2);
    await btn.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(btn).toBeFocused();
    await expect(tip).toBeVisible();
    await evidence(page, 'TC-022', `${vp.width}-focus`);
  });
}
