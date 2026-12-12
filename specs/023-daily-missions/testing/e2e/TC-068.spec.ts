import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, missionsButton, newHv, openPanel, preset, row, sameHvOtherDevice, today, village } from './helpers';

test.afterEach(closeOpened);

// V26-96: S26 has no 2D version — without WebGL only the 3D error screen shows, nothing of 023 (AC-4.6, AC-13.5).
test('[023:AC-13.5] [023:AC-4.6] TC-068 no WebGL: only the 3D error screen, no 023 parts, the box not seen; with WebGL: the box, then "Đi tới" walks to "Khách sạn" without focusing any card', async ({ browser }) => {
  test.setTimeout(180_000);
  // a new HV whose first S26 opening has no WebGL
  const h = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  await preset(h.page, ['topic@khach-san', 'temple', 'run-1'], undefined, false);
  // 1. S26 without WebGL
  await h.page.goto(MAP);
  const err = h.page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 30_000 });
  await expect(err.getByText('Không tải được hình 3D')).toBeVisible();
  await expect(err.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(err.locator('.scene3d-error__skeleton')).toBeAttached();
  await h.page.waitForTimeout(4500); // the daily box would show by now (it waits ≤ 4 s for 020)
  await expect(missionsButton(h.page)).toHaveCount(0);
  await expect(h.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
  await expect(h.page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  await expect(h.page.getByRole('button', { name: 'Đi tới' })).toHaveCount(0);
  await expect(h.page.locator('.village-card, [data-item]')).toHaveCount(0);
  await evidence(h.page, 'TC-068', 1);
  expect((await today(h.page)).boxSeen).toBe(false);
  // 2. the same account with WebGL: "Tôi đã hiểu" → the daily box shows with the same 3 missions
  const w = await sameHvOtherDevice(browser, h.ctx, { viewport: DESKTOP });
  await w.page.goto(MAP);
  await expect(w.page.locator('[data-village]').first()).toBeAttached({ timeout: 30_000 });
  const ok = w.page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.waitFor({ timeout: 8000 }).then(() => ok.click()).catch(() => undefined);
  const box = w.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  await expect(box).toBeVisible({ timeout: 10_000 });
  await expect(box).toContainText('Hoàn thành chủ đề Khách sạn');
  await expect(box).toContainText('Cầu nguyện và cúng dường ở Chùa');
  await expect(box).toContainText('Chơi 1 lượt Chạy cùng chibi');
  await evidence(w.page, 'TC-068', 2);
  // 3. close the box, open the panel, "Đi tới" on the "Chủ đề" row
  await box.getByRole('button', { name: 'Để sau' }).click();
  await openPanel(w.page);
  await row(w.page, 'topic@khach-san').getByRole('button', { name: 'Đi tới' }).click();
  await expect(w.page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  await expect.poll(async () => (await village(w.page)).guide, { timeout: 5000 }).toBe('conv2');
  await expect.poll(async () => (await village(w.page)).player.walking, { timeout: 10_000 }).toBe(true);
  // no card is scrolled to or focused (there is none any more)
  expect(await w.page.evaluate(() => !!document.activeElement?.closest('[data-item]'))).toBe(false);
  await expect
    .poll(async () => { const v = await village(w.page); const d = v.doors.conv2; return Math.hypot(v.player.x - d[0], v.player.z - d[1]); }, { timeout: 90_000 })
    .toBeLessThan(2);
  await w.page.waitForTimeout(1500);
  await expect(w.page).toHaveURL(/\/giai-tri$/);
  await expect(w.page.locator('[data-screen="S31"]')).toHaveCount(0);
  await evidence(w.page, 'TC-068', 3);
});
