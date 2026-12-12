import { expect, test } from '@playwright/test';
import { ORIGIN, call, closeOpened, evidence, newPage, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-10.2] TC-065 signed out: /giai-tri goes to A01 with returnTo and back to S26 after signing in; the city API answers 401 without data', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newPage(browser);
  // 2. no cookie
  const stream = await page.request.get('/api/city/stream?tab=x');
  expect(stream.status()).toBe(401);
  expect(await stream.text()).not.toContain('hello');
  const post = await call(page, 'POST', '/api/city/channel', { cid: 'x', text: 'hi' });
  expect(post.status).toBe(401);
  // 1. /giai-tri → A01 with returnTo → sign in (seeded HV 1) → S26
  await page.goto('/giai-tri');
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=%2Fgiai-tri/);
  await evidence(page, 'TC-065', 1);
  await call(page, 'DELETE', '/api/dev/throttles');
  await page.getByLabel('Email').fill('hv1@sat.dev');
  await page.getByLabel('Mật khẩu').fill('HocVien2026');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/dang-nhap'), { timeout: 15_000 });
  await evidence(page, 'TC-065', 2);
  await expect(page).toHaveURL(`${ORIGIN}/giai-tri`);
  await expect.poll(async () => (await state(page)).connection, { timeout: 30_000 }).toBe('online');
});
