import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, alphaOf, badge, closeOpened, evidence, missionsButton, newHv, openMap, openPanel, preset } from './helpers';

test.afterEach(closeOpened);

// V26-96: no 2D version any more; V26-99: the drop is a pre-tinted translucent fill without backdrop blur, like 019's buttons.
for (const vp of [DESKTOP, PHONE]) {
  test(`[023:AC-4.2] TC-023 3D: a water-drop "Nhiệm vụ" button like 019's round buttons (no blur, ≤ 70 % opaque, light edge), same badge, opens the panel (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(120_000);
    const a = await newHv(browser, { viewport: vp });
    await preset(a.page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
    // 1. the 3D map
    await openMap(a.page);
    const btn = missionsButton(a.page);
    await expect(btn).toBeVisible();
    const zoom = a.page.getByRole('button', { name: 'Phóng to' });
    const style = (l: typeof btn) =>
      l.evaluate((e) => {
        const s = getComputedStyle(e);
        return { bg: s.backgroundColor, img: s.backgroundImage, blur: s.backdropFilter, opacity: s.opacity, border: s.borderTopColor, shadow: s.boxShadow, w: e.getBoundingClientRect().width, radius: s.borderRadius };
      });
    const s3 = await style(btn);
    const sz = await style(zoom);
    console.log(vp.width, '3D missions', JSON.stringify(s3), 'zoom', JSON.stringify(sz));
    // 2. the same water-drop style as 019's round buttons
    expect(await btn.evaluate((e) => e.classList.contains('village-zoom__btn'))).toBe(true);
    expect(s3.blur).toBe('none');
    expect(sz.blur).toBe('none');
    expect(s3.bg).toBe(sz.bg);
    expect(s3.img).toBe(sz.img);
    expect(s3.border).toBe(sz.border);
    expect(s3.shadow).toBe(sz.shadow);
    expect(alphaOf(s3.bg) * Number(s3.opacity)).toBeLessThanOrEqual(0.7);
    // light edge: a bright inner rim (inset light line), as 019's drops
    // computed box-shadow lists layers as "<colour> <offsets>[ inset]", separated by ", " outside the colour's brackets
    const layers = s3.shadow.split(/,(?![^(]*\))/).map((x) => x.trim());
    const rim = layers.find((x) => /\binset\b/.test(x));
    expect(rim, `inset rim in ${s3.shadow}`).toBeTruthy();
    const [er = 0, eg = 0, eb = 0] = ((rim!.match(/rgba?\(([^)]+)\)/)?.[1] ?? '').match(/[\d.]+/g) ?? []).map(Number);
    expect((er + eg + eb) / 3).toBeGreaterThan(200);
    await expect(badge(a.page)).toHaveAttribute('data-badge', '1');
    // no other opaque "Nhiệm vụ" button (the 2D one is gone)
    await expect(missionsButton(a.page)).toHaveCount(1);
    await expect(a.page.locator('.missions-button--2d')).toHaveCount(0);
    await evidence(a.page, 'TC-023', `3d-${vp.width}`);
    const panel = await openPanel(a.page);
    await expect(panel.locator('.mission-row:not(.mission-row--bonus)')).toHaveCount(3);
  });
}
