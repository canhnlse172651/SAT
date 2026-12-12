import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, TOPIC, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-1.1] TC-001 S31 is full-window for every topic and every old S29 / S30 link', async ({ browser }) => {
  test.setTimeout(240_000);
  const paths = [TOPIC('khach-san'), TOPIC('san-bay'), '/giai-tri/nha-hang', `${TOPIC('khach-san')}/1`, `${TOPIC('ga-tau-san-bay')}/2`];
  for (const vp of [PHONE, DESKTOP]) {
    const { page, ctx } = await seedHv(browser, 2, { viewport: vp });
    for (const p of paths) {
      await page.goto(p);
      await expect(page.locator('[data-screen="S31"]'), p).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('[data-screen]').first(), p).toHaveAttribute('data-screen', 'S31');
      await expect(page.locator('[data-screen="S29"], [data-screen="S30"]'), p).toHaveCount(0);
      for (const sel of ['.hv-tabbar', '.hv-head', '.hv-brand', '.hv-me'])
        await expect(page.locator(sel), `${p} ${sel}`).toHaveCount(0);
      await expect(page.getByRole('navigation', { name: 'Thanh tab' }), p).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Cửa hàng', exact: true }), p).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Cửa hàng', exact: true }), p).toHaveCount(0);
      const back = page.getByRole('button', { name: 'Quay lại' });
      await expect(back, p).toBeVisible();
      const b = (await back.boundingBox())!;
      expect(b.x, `${p} Quay lại left`).toBeLessThan(vp.width / 4);
      expect(b.y, `${p} Quay lại top`).toBeLessThan(100);
      const s = (await page.locator('[data-screen="S31"]').boundingBox())!;
      expect(Math.round(s.width), p).toBeGreaterThanOrEqual(vp.width - 1);
      expect(Math.round(s.height), p).toBeGreaterThanOrEqual(vp.height - 1);
    }
    await evidence(page, 'TC-001', vp.width);
    await ctx.close();
  }
});
