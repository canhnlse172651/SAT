import { expect, test } from '@playwright/test';
import { PHONE, WIDE, closeOpened, evidence, newHv, openTopic, waitPhase } from './helpers';

test.afterEach(closeOpened);

for (const [vp, h, tag] of [[WIDE, 212, 'wide'], [PHONE, 292, 'phone']] as const)
  test(`[022:AC-18.1] [022:AC-18.6] TC-202 bottom panel keeps its height, the hint floats over the scene (${tag})`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, { viewport: vp });
    await openTopic(page, 'khach-san');
    await page.getByRole('button', { name: 'Nói chuyện với Lễ tân' }).click();
    await waitPhase(page, ['stage']);
    const wrong = page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first();
    await expect(wrong).toBeVisible({ timeout: 20_000 });
    const panel = page.locator('.story-panel').last();
    const stage = page.locator('.story-stage');
    const p0 = (await panel.boundingBox())!;
    const s0 = (await stage.boundingBox())!;
    expect(Math.round(p0.height)).toBe(h);
    // 1. A wrong option.
    await wrong.click();
    const hint = page.locator('.conv-hint');
    await expect(hint).toBeVisible();
    await expect(hint).toContainText('Chưa đúng');
    const p1 = (await panel.boundingBox())!;
    const s1 = (await stage.boundingBox())!;
    expect(Math.round(p1.height)).toBe(h);
    expect(Math.round(s1.height)).toBe(Math.round(s0.height));
    const hb = (await hint.boundingBox())!;
    expect(hb.y + hb.height, 'hint bottom above the panel').toBeLessThanOrEqual(p1.y + 1);
    expect(hb.y, 'hint inside the scene').toBeGreaterThanOrEqual(s1.y - 1);
    expect(p1.y - (hb.y + hb.height), 'hint just above the panel').toBeLessThan(40);
    await evidence(page, 'TC-202', `1-${tag}`);
    // 2. The right option.
    await page.locator('.conv-option[data-right="true"][data-state="open"]').first().click();
    await page.waitForTimeout(500);
    const p2 = (await panel.boundingBox())!;
    const s2 = (await stage.boundingBox())!;
    expect(Math.round(p2.height)).toBe(h);
    expect(Math.round(s2.height)).toBe(Math.round(s0.height));
    await evidence(page, 'TC-202', `2-${tag}`);
  });
