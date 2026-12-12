import { expect, test } from '@playwright/test';
import { call, closeOpened, evidence, MAP, openLobby, play, seedHv } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.9] TC-116 401 → A01 với returnTo, lượt chưa nộp, đăng nhập lại → S26; 422 / 404 → "Không ghi nhận…"', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2);
  const results: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/result')) results.push(r.url());
  });
  // 1. 401
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
  await page.route('**/api/game/runs/*/answers', (route) =>
    route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: { code: 'UNAUTHENTICATED', message: 'x', requestId: 'r', details: { reason: 'expired' } } }) }),
  );
  await page.waitForTimeout(1650);
  await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').first().click();
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=/, { timeout: 15_000 });
  console.log('A01', page.url());
  expect(results).toEqual([]);
  await evidence(page, 'TC-116', 1);
  await page.unroute('**/api/game/runs/*/answers');
  await call(page, 'POST', '/api/auth/logout');
  await call(page, 'DELETE', '/api/dev/throttles');
  await page.reload();
  await page.getByLabel('Email').fill('hv2@sat.dev');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('HocVien2026');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  expect(results).toEqual([]);
  await evidence(page, 'TC-116', 2);
  // 2. 422 và 404 (mỗi mã một lượt mới)
  for (const status of [422, 404]) {
    await openLobby(page);
    await play(page, 'Chế độ đơn giản');
    await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
    await page.route('**/api/game/runs/*/answers', (route) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ error: { code: status === 404 ? 'NOT_FOUND' : 'RUN_REJECTED', message: 'x', requestId: 'r' } }) }),
    );
    await page.waitForTimeout(1650);
    await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').first().click();
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel).toBeVisible({ timeout: 15_000 });
    await expect(panel.getByText('Không ghi nhận được kết quả lượt chơi này.')).toBeVisible({ timeout: 15_000 });
    await evidence(page, 'TC-116', `${status}`);
    await page.unroute('**/api/game/runs/*/answers');
  }
});
