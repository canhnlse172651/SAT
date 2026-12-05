import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-19.3] TC-178 nhân vật mặc định mặc thử món Nam / Nữ, giữ da, tóc, màu tóc', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 300 });
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const t0 = (await booth.getAttribute('data-tryon'))!;
  const look = (t: string) => t.split(', ').slice(1, 3).join(', '); // "Màu da: …, Tóc … màu …"
  console.log('default', t0);
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const pick = (r: string, v: string) => page.getByRole('radiogroup', { name: r }).getByRole('radio', { name: v }).click();
  await pick('Giới tính', 'Nam');
  await pick('Nhóm', 'Nón');
  await shelf.getByRole('button', { name: /^Mũ phớt,/ }).click();
  let t = (await booth.getAttribute('data-tryon'))!;
  expect(t).toMatch(/^Nhân vật: Nam,/);
  expect(t).toContain('Nón: Mũ phớt');
  expect(look(t)).toBe(look(t0));
  await evidence(page, 'TC-178', 1);
  await pick('Giới tính', 'Nữ');
  await shelf.getByRole('button', { name: /^Nơ cài tóc,/ }).click();
  t = (await booth.getAttribute('data-tryon'))!;
  expect(t).toMatch(/^Nhân vật: Nữ,/);
  expect(t).toContain('Nón: Nơ cài tóc');
  expect(look(t)).toBe(look(t0));
  await evidence(page, 'TC-178', 2);
});
