import { expect, test } from '@playwright/test';
import { PHONE, anchors, closeOpened, evidence, inScene, newHv, panelHead, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-16.1] [022:AC-16.2] TC-098 TC-099 the chef off screen: marker + edge arrow "Đầu bếp", panel; tapping the marker walks to the kitchen and starts stage 3', async ({ browser }) => {
  test.setTimeout(180_000);
  for (const via of ['marker', 'button'] as const) {
    const { page, ctx } = await newHv(browser, { viewport: PHONE });
    await stagesViaApi(page, 'nha-hang', 2);
    await page.goto('/giai-tri/nha-hang');
    await waitPhase(page, ['await']);
    await page.waitForTimeout(1500);
    if (via === 'marker') {
      // TC-098
      const a = await anchors(page);
      console.log('[TC-098] chef', JSON.stringify(a.chef), 'in scene', await inScene(page, a.chef));
      expect.soft(await inScene(page, a.chef), 'precondition: the chef is outside the scene').toBe(false);
      await expect(page.locator('.story-marker')).toHaveCount(1);
      const arrow = page.locator('.story-arrow');
      if (!(await inScene(page, a.chef))) {
        await expect(arrow).toBeVisible();
        await expect(arrow).toContainText('Đầu bếp');
      }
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
    await expect(page.locator('.story-marker')).toHaveCount(0, { timeout: 3000 });
    await expect(page.getByText('Đang đi tới Đầu bếp…')).toBeVisible();
    await evidence(page, 'TC-099', `${via}-walk`);
    await waitPhase(page, ['stage'], 30_000);
    const st = await story(page);
    expect(st.at).toBe('kitchen');
    expect(st.stage).toBe(3);
    await evidence(page, 'TC-099', via);
    await ctx.close();
  }
});
