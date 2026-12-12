import { test, expect } from '@playwright/test';
import { call, clearThrottles, freshEmail, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-1.4] TC-004 Đăng ký công khai luôn tạo GV; không endpoint công khai nào tạo HV', async ({ page, browser }) => {
  await page.goto('/dang-ky');
  await clearThrottles(page);
  const email = freshEmail('tc004');
  const reg = await call(page, 'POST', '/api/auth/register', {
    displayName: 'Cô Vai Trò',
    email,
    password: 'Matkhau123',
    passwordConfirm: 'Matkhau123',
    role: 'HV',
  });
  if (reg.status === 201) {
    // sign in with that e-mail (fresh context) and read the session
    const ctx = await browser.newContext({ baseURL: page.url().replace(/\/dang-ky.*$/, '') });
    const p2 = await ctx.newPage();
    const login = await call(p2, 'POST', '/api/auth/login', { email, password: 'Matkhau123' });
    expect(login.status).toBe(200);
    const s = await call(p2, 'GET', '/api/session');
    expect(s.status).toBe(200);
    expect(s.body.user.role).toBe('GV');
    await ctx.close();
  } else {
    expect(reg.status, JSON.stringify(reg.body)).toBe(400);
  }

  // no public endpoint creates a student
  const anon = await browser.newContext({ baseURL: page.url().replace(/\/dang-ky.*$/, '') });
  const p3 = await anon.newPage();
  const create = await call(p3, 'POST', '/api/students', { displayName: 'HV Lạ', email: freshEmail('tc004hv') });
  expect(create.status).toBe(401);
  await anon.close();
});
