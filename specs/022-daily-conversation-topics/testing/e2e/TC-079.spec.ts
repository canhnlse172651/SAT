import { expect, test } from '@playwright/test';
import { closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-6] TC-079 old S29 / S30 links at 360 – 1920 px: always S31, no horizontal scroll', async ({ browser }) => {
  test.setTimeout(300_000);
  const paths = ['/giai-tri/giao-tiep/khach-san', '/giai-tri/giao-tiep/khach-san/2', '/giai-tri/giao-tiep/benh-vien', '/giai-tri/giao-tiep/benh-vien/1', '/giai-tri/giao-tiep/ga-tau-san-bay', '/giai-tri/giao-tiep/ga-tau-san-bay/3'];
  for (const vp of [{ width: 360, height: 640 }, { width: 430, height: 932 }, { width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    const { page, ctx } = await seedHv(browser, 2, { viewport: vp });
    for (const p of paths) {
      await page.goto(p);
      await expect(page.locator('[data-screen="S31"]'), p).toBeVisible();
      await expect(page.locator('.story-panel').last()).toBeVisible();
      const sc = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
      expect(sc.s, `${vp.width} ${p}`).toBeLessThanOrEqual(sc.c);
    }
    await evidence(page, 'TC-079', vp.width);
    await ctx.close();
  }
});
