import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.5] TC-174 đổi nhóm / giới tính: kệ mới, số dư, mặc thử và bảng chi tiết giữ nguyên', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 2322 });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const pick = (r: string, v: string) => page.getByRole('radiogroup', { name: r }).getByRole('radio', { name: v }).click();
  await pick('Nhóm', 'Nón');
  await shelf.getByRole('button', { name: /^Vương miện,/ }).click();
  for (const [r, v] of [['Nhóm', 'Giày dép'], ['Giới tính', 'Chung']] as const) {
    await pick(r, v);
    const ids = ((await booth.getAttribute('data-shelf')) ?? '').split(/[ ,]+/).filter(Boolean);
    expect(ids.every((i) => i.startsWith('shoes:')), ids.join(',')).toBe(true);
    await expect(page.getByText('2.322 xu', { exact: true })).toBeVisible();
    expect(await booth.getAttribute('data-tryon')).toContain('Nón: Vương miện');
    await expect(page.getByRole('heading', { name: 'Vương miện' })).toBeVisible();
    await evidence(page, 'TC-174', v);
  }
});
