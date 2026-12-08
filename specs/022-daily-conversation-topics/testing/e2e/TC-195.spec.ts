import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, anchors, closeOpened, evidence, nameVisibility, newHv, openTopic, story } from './helpers';

test.afterEach(closeOpened);

for (const [vp, tag] of [[DESKTOP, 'desktop'], [PHONE, 'phone']] as const)
  test(`[022:AC-15.2] [022:AC-15.3] [022:NFR-19] TC-195 hotel lobby, receptionist marked, bystanders inert (${tag})`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { page } = await newHv(browser, { viewport: vp });
    // 1. Open S31 Khách sạn, picture of the scene (glass door, 前台 desk, 2 lifts, sofa, trolley, chandelier: screenshot).
    await openTopic(page, 'khach-san');
    await page.waitForTimeout(1500);
    const st = await story(page);
    await expect(page.locator('.story-stage canvas'), '3D room (the V26-96 data-story has no view field)').toHaveCount(1); expect(await page.locator('[data-scene3d="error"]').count()).toBe(0);
    expect(st.at).toBe('door');
    expect((await nameVisibility(page)).reception).toBe(true);
    await expect(page.locator('.story-name--reception')).toHaveText('Lễ tân · 前台 qiántái');
    await expect(page.locator('.story-marker')).toBeVisible();
    await expect(page.locator('.story-marker')).toHaveText('Nói chuyện');
    await evidence(page, 'TC-195', `1-${tag}`);
    // 2. Tap the guest on the sofa, then the bellboy: nothing happens (no line, nothing to choose).
    const box = (await page.locator('.story-stage').boundingBox())!;
    let tapped = 0;
    for (const who of ['guest1', 'bellboy']) {
      const a = (await anchors(page))[who];
      expect(a, who).toBeTruthy();
      const y = (a.y + a.head) / 2;
      if (a.x < 0 || a.x > box.width || y < 0 || y > box.height) continue; // outside the phone's window
      tapped++;
      await page.mouse.click(box.x + a.x, box.y + y);
      await page.waitForTimeout(1500);
      const s = await story(page);
      expect(s.phase, who).toBe('await');
      expect(s.turn, who).toBe(0);
      await expect(page.locator('.story-bubble')).toBeHidden();
      await expect(page.locator('.conv-option')).toHaveCount(0);
    }
    expect(tapped).toBeGreaterThan(0);
    await evidence(page, 'TC-195', `2-${tag}`);
  });
