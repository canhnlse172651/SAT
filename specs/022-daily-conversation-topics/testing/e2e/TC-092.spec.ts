import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.1] TC-092 S31 top bar, scene in the middle, bottom panel, both full width', async ({ browser }) => {
  test.setTimeout(120_000);
  for (const vp of [PHONE, DESKTOP]) {
    const { page, ctx } = await newHv(browser, { viewport: vp });
    await page.goto('/giai-tri/nha-hang');
    await waitPhase(page, ['await']);
    const bar = page.locator('.story-bar');
    await expect(bar.getByRole('button', { name: 'Quay lại' })).toBeVisible();
    await expect(bar.getByRole('heading', { level: 1 })).toHaveText('Nhà hàng · 餐厅 cāntīng');
    await expect(bar.locator('.conv-bar__turn')).toHaveText('Chặng 1/5');
    await expect(bar.getByRole('button', { name: 'Lịch sử hội thoại' })).toBeVisible();
    await expect(bar.getByRole('button', { name: 'Tùy chọn' })).toBeVisible();
    const b = (await bar.boundingBox())!;
    const s = (await page.locator('.story-stage').boundingBox())!;
    const p = (await page.locator('.story-panel').last().boundingBox())!;
    expect(b.y + b.height).toBeLessThanOrEqual(s.y + 1);
    expect(s.y + s.height).toBeLessThanOrEqual(p.y + 1);
    expect(p.y + p.height).toBeGreaterThanOrEqual(vp.height - 2);
    expect(s.width).toBeGreaterThanOrEqual(vp.width - 2);
    expect(p.width).toBeGreaterThanOrEqual(vp.width - 2);
    await evidence(page, 'TC-092', vp.width);
    await ctx.close();
  }
});
