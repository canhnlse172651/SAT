import { expect, test } from '@playwright/test';
import { Bot, closeOpened, endRun3d, evidence, newHv, presetMissions, S24, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-22.3] TC-203 thông báo "Hoàn thành nhiệm vụ …" trên S23 / S24 không lấy tiêu điểm, không chặn thao tác', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  try {
    await presetMissions(page, ['topic@nha-hang', 'temple', 'run-1']);
    // 1. lượt 3D, 1 câu, "Tạm dừng" > "Kết thúc lượt"
    await start3d(page);
    const bot = new Bot(page, { dodge: true, answer: 'right' });
    await bot.until((s) => !!s.question, 60_000, 50);
    await bot.until((s) => !s.question, 20_000, 50);
    await endRun3d(page, bot);
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    const toast = page.getByRole('status').filter({ hasText: /^Hoàn thành nhiệm vụ/ });
    // the element that has focus when the panel shows (before the toast)
    const focusBefore = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement;
      e.dataset['qaFocus'] = '1';
      return `${e.tagName} ${(e.innerText ?? '').trim().slice(0, 20)}`;
    });
    for (let k = 0; k < 30 && !(await toast.count()); k++) {
      await page.clock.runFor(200);
      await page.waitForTimeout(100);
    }
    await expect(toast.first()).toBeVisible();
    const focus = await page.evaluate(() => ({
      same: (document.activeElement as HTMLElement | null)?.dataset['qaFocus'] === '1',
      inToast: !!document.activeElement?.closest('[role="status"]') && document.activeElement !== document.body,
    }));
    const box = (await toast.first().boundingBox())!;
    console.log('S23 toast', await toast.first().innerText(), 'focus before', focusBefore, JSON.stringify(focus), 'y', box.y);
    expect(box.y).toBeLessThan(120);
    await expect(toast.first().getByRole('button', { name: 'Đóng' })).toBeVisible();
    expect(focus).toEqual({ same: true, inToast: false });
    await expect(panel.getByRole('button', { name: 'Chơi lại' })).toBeEnabled();
    await evidence(page, 'TC-203', 1);
    await serverClockReset(page);
    await page.clock.resume();
    // 3. "Mặc thử 3 món" 2/3 → món thứ 3 ở S24
    await presetMissions(page, ['try-on', 'temple', 'run-1'], [2, 0, 0]);
    await page.goto(S24);
    await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
    await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Chung' }).click();
    await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
    const item = page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Bốt,/ });
    await item.click();
    await expect(toast.first()).toBeVisible({ timeout: 10_000 });
    const f2 = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
    const b2 = (await toast.first().boundingBox())!;
    console.log('S24 toast', await toast.first().innerText(), 'focus', f2, 'y', b2.y);
    expect(b2.y).toBeLessThan(120);
    expect(f2.startsWith('Bốt,')).toBe(true);
    expect(await page.locator('[data-booth]').getAttribute('data-tryon')).toContain('Giày dép: Bốt');
    await expect(page.getByRole('heading', { name: 'Bốt' })).toBeVisible();
    await evidence(page, 'TC-203', 2);
  } finally {
    await serverClockReset(page);
  }
});
