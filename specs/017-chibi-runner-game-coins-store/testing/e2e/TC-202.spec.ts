import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, newPage, presetMissions, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-22.2] TC-202 mặc thử 3 món khác nhau ở S24 (3D, danh sách tương đương, 2D) hoàn thành "Mặc thử 3 món"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newHv(browser);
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
  // 3. 2D, "Bốt"
  const d2 = await newPage(browser, { noWebGL: true });
  await d2.ctx.addCookies(await ctx.cookies());
  await d2.page.goto(S24);
  await expect(d2.page.locator('[data-booth]')).toHaveAttribute('data-booth', '2d', { timeout: 20_000 });
  await pick(d2.page, 'Giới tính', 'Chung');
  await pick(d2.page, 'Nhóm', 'Giày dép');
  await d2.page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Bốt,/ }).click();
  await expect(d2.page.getByRole('heading', { name: 'Bốt' })).toBeVisible();
  await evidence(d2.page, 'TC-202');
  // 4.
  await expect.poll(async () => ((await api(page, 'GET', '/api/missions/today')).missions as { id: string; progress: number; target: number; state: string }[]).find((x) => x.id === 'try-on')).toMatchObject({ progress: 3, target: 3, state: 'done' });
  m = ((await api(page, 'GET', '/api/missions/today')).missions as { id: string; progress: number }[]).find((x) => x.id === 'try-on')!;
  expect((await api(page, 'GET', '/api/store')).balance).toBe(0);
});
