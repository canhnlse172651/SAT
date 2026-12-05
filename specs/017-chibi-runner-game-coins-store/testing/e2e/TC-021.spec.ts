/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, isolatedHv, makeWords, openLobby, play, simpleAnswer, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-3.5] TC-021 từ không có âm thanh → không có biểu ngữ "Nghe và chọn chữ Hán"', async ({ browser }) => {
  test.setTimeout(180_000);
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: false }), true);
  const page = h.page;
  await openLobby(page);
  const sw = page.getByRole('switch', { name: 'Âm thanh' }).or(page.getByRole('checkbox', { name: 'Âm thanh' }));
  if (!(await sw.isChecked())) await sw.click();
  // 1. lượt 3D: bộ câu hỏi thiết bị nhận lúc bắt đầu + biểu ngữ câu 1
  const started = page.waitForResponse((r) => r.url().endsWith('/api/game/runs') && r.request().method() === 'POST');
  await play(page, '3D');
  const run = await (await started).json();
  const types = (run.questions as any[]).map((q) => q.type);
  expect(types.length).toBeGreaterThanOrEqual(3);
  expect(types.filter((t) => t === 'listenToHanzi').length).toBe(0);
  const banner = page.locator('.run-hud__banner');
  await expect(banner).toBeVisible({ timeout: 30_000 });
  expect(await banner.innerText()).not.toContain('Nghe và chọn chữ Hán');
  await evidence(page, 'TC-021', 1);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  await page.getByRole('button', { name: 'Về Trò chơi' }).click();
  // 2. Chế độ đơn giản: 10 biểu ngữ
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  for (let i = 0; i < 10; i++) {
    const t = await page.locator('.simple-run__prompt').innerText();
    expect(t).not.toContain('Nghe và chọn chữ Hán');
    await simpleAnswer(page, 0, true);
  }
  await evidence(page, 'TC-021', 2);
});
