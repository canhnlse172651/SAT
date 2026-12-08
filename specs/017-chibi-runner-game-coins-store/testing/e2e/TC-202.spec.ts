import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, presetMissions, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-22.2] TC-202 mặc thử 3 món khác nhau ở S24 (kệ, danh sách tương đương, bàn phím) hoàn thành "Mặc thử 3 món"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 0 });
  await presetMissions(page, ['try-on', 'temple', 'run-1']);
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const pick = (p: typeof page, r: string, v: string) => p.getByRole('radiogroup', { name: r }).getByRole('radio', { name: v }).click();
  // 1. "Mũ len" trên kệ (chuột vào ô của món), "Áo hoodie" trong danh sách tương đương (bàn phím)
  await pick(page, 'Giới tính', 'Chung');
  await pick(page, 'Nhóm', 'Nón');
  const beanie = shelf.getByRole('button', { name: /^Mũ len,/ });
  const bb = (await beanie.boundingBox())!;
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await expect(page.getByRole('heading', { name: 'Mũ len' })).toBeVisible();
  expect(await booth.getAttribute('data-tryon')).toContain('Nón: Mũ len');
  await pick(page, 'Nhóm', 'Áo');
  const hoodie = shelf.getByRole('button', { name: /^Áo hoodie,/ });
  await hoodie.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Áo hoodie' })).toBeVisible();
  // 2. chọn lại "Mũ len"
  await pick(page, 'Nhóm', 'Nón');
  await shelf.getByRole('button', { name: /^Mũ len,/ }).click();
  await expect(page.getByRole('heading', { name: 'Mũ len' })).toBeVisible();
  let m = ((await api(page, 'GET', '/api/missions/today')).missions as { id: string; progress: number }[]).find((x) => x.id === 'try-on')!;
  expect(m.progress).toBe(2);
  // 3. "Bốt" (nhóm "Giày dép") trong danh sách tương đương bằng bàn phím (Enter) — V26-96: không còn bản 2D
  await pick(page, 'Nhóm', 'Giày dép');
  const boots = shelf.getByRole('button', { name: /^Bốt,/ });
  await boots.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Bốt' })).toBeVisible();
  expect(await booth.getAttribute('data-tryon')).toContain('Bốt');
  await evidence(page, 'TC-202');
  // 4.
  await expect.poll(async () => ((await api(page, 'GET', '/api/missions/today')).missions as { id: string; progress: number; target: number; state: string }[]).find((x) => x.id === 'try-on')).toMatchObject({ progress: 3, target: 3, state: 'done' });
  m = ((await api(page, 'GET', '/api/missions/today')).missions as { id: string; progress: number }[]).find((x) => x.id === 'try-on')!;
  expect((await api(page, 'GET', '/api/store')).balance).toBe(0);
});
