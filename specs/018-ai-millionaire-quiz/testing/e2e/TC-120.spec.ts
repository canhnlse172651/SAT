import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-6.5] TC-120 Màn hình rộng: thanh câu hỏi và lưới đáp án ≥ 90 % chiều rộng, không cuộn ngang, chân bảng thấy được', async () => {
  const { page } = await newHv({ balance: 100, viewport: { width: 1280, height: 720 } });
  await startRound(page, 10);
  for (const vp of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(600);
    const bar = (await page.locator('.quiz-bar').boundingBox())!;
    const grid = (await page.locator('.quiz-answers').boundingBox())!;
    console.log(vp.width, 'bar', Math.round((bar.width / vp.width) * 100), 'grid', Math.round((grid.width / vp.width) * 100));
    expect(bar.width / vp.width, `bar ${vp.width}`).toBeGreaterThanOrEqual(0.9);
    expect(grid.width / vp.width, `grid ${vp.width}`).toBeGreaterThanOrEqual(0.9);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    for (const sel of ['.quiz-answers button >> nth=3', '.quiz-panel__foot']) {
      const b = (await page.locator(sel).boundingBox())!;
      expect(b.y + b.height, `${sel} ${vp.width}`).toBeLessThanOrEqual(vp.height + 1);
    }
    await evidence(page, 'TC-120', vp.width);
  }
});
