import { expect, test } from '@playwright/test';
import { anchors, closeOpened, evidence, inScene, newHv, panelHead, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-16.1] [022:AC-16.2] TC-098 TC-099 the chef off screen: marker + edge arrow "Đầu bếp", panel; tapping the marker walks to the kitchen and starts stage 3', async ({ browser }) => {
  test.setTimeout(180_000);
  for (const via of ['marker', 'button'] as const) {
    // test case (changed 2026-12-08 after QA): 360×640 — at 390×844 the whole dining room fits the scene
    const { page, ctx } = await newHv(browser, { viewport: { width: 360, height: 640 } });
    await stagesViaApi(page, 'nha-hang', 2);
    await page.goto('/giai-tri/nha-hang');
    await waitPhase(page, ['await']);
    await page.waitForTimeout(1500);
    if (via === 'marker') {
      // TC-098
      // "ở ngoài vùng cảnh" read from [data-anchors]: the chef's figure (head → feet) is not wholly inside the scene. QA
      // 2026-12-08 17:30: the feet anchor never leaves the scene (y = 35 at 360×640, 14 at 360×560 and at every lower window —
      // the scene keeps a minimum height), only the head does (head −5 / −25)
      const wholly = async (p: { x: number; y: number; head: number } | undefined) => {
        if (!p) return false;
        const box = (await page.locator('.story-stage').boundingBox())!;
        return p.x >= 0 && p.x <= box.width && p.head >= 0 && p.y <= box.height;
      };
      let a = await anchors(page);
      console.log('[TC-098] 360×640 chef', JSON.stringify(a.chef), 'feet in scene', await inScene(page, a.chef), 'wholly', await wholly(a.chef));
      await evidence(page, 'TC-098', '360x640');
      // test case: if the chef is still in the scene at 360×640, use a lower window (e.g. 360×560)
      for (const h of [560, 520, 480, 440]) {
        if (!(await wholly(a.chef))) break;
        await page.setViewportSize({ width: 360, height: h });
        await page.waitForTimeout(1500);
        a = await anchors(page);
        console.log(`[TC-098] 360×${h} chef`, JSON.stringify(a.chef), 'wholly', await wholly(a.chef));
      }
      expect(await wholly(a.chef), 'precondition: the chef is outside the scene').toBe(false);
      await expect(page.locator('.story-marker')).toHaveCount(1);
      const arrow = page.locator('.story-arrow');
      await expect(arrow).toBeVisible();
      await expect(arrow).toContainText('Đầu bếp');
      // the arrow points towards the chef (above the scene's middle → an upward angle)
      const angle = await arrow.evaluate((e) => parseFloat(getComputedStyle(e).getPropertyValue('--arrow-angle')));
      console.log('[TC-098] arrow angle (rad)', angle);
      expect(angle, 'the arrow points up towards the chef').toBeLessThan(0);
      expect(await panelHead(page)).toContain('Chặng 3/5 · Trò chuyện với đầu bếp');
      const panel = page.locator('.story-panel').last();
      await expect(panel).toContainText('和厨师聊天');
      await expect(panel).toContainText('hé chúshī liáotiān');
      await expect(panel).toContainText('Tiếp theo: nói chuyện với Đầu bếp ở Quầy bếp.');
      await expect(panel.getByRole('button', { name: 'Nói chuyện với Đầu bếp' })).toBeVisible();
      await evidence(page, 'TC-098', 1);
    }
    // TC-099
    if (via === 'marker') {
      const arrow = page.locator('.story-arrow');
      if (await arrow.isVisible().catch(() => false)) await arrow.click();
      else await page.locator('.story-marker').click();
    } else await page.getByRole('button', { name: 'Nói chuyện với Đầu bếp' }).click();
    const tTap = Date.now();
    // test case (V26-97): the marker is gone ≤ 0,5 s after the tap (as soon as the walk starts)
    await expect(page.locator('.story-marker')).toHaveCount(0, { timeout: 3000 });
    const goneMs = Date.now() - tTap;
    console.log('[TC-099]', via, 'marker gone after', goneMs, 'ms');
    expect(goneMs, 'marker gone ≤ 0,5 s after the tap').toBeLessThanOrEqual(500);
    await expect(page.locator('.story-panel').getByText('Đang đi tới Đầu bếp…')).toBeVisible();
    await evidence(page, 'TC-099', `${via}-walk`);
    await waitPhase(page, ['stage'], 30_000);
    const st = await story(page);
    expect(st.at).toBe('kitchen');
    expect(st.stage).toBe(3);
    await evidence(page, 'TC-099', via);
    await ctx.close();
  }
});
