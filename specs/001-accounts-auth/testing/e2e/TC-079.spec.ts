import { test, expect } from '@playwright/test';
import { call, clearThrottles, freshEmail, loginApi, newPage, SEED_GV } from './helpers';

const TOO_MANY = 'Bạn đã thao tác quá nhiều lần. Vui lòng thử lại sau.';

test('[001:NFR-5] TC-079 Giới hạn theo địa chỉ mạng: 10 lượt đăng ký / giờ, 50 lần đăng nhập sai / 15 phút', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newPage(browser);
  // 0. reset the counters
  await clearThrottles(page);
  try {
    // 1. 11 registrations
    const reg: { status: number; body: any }[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
    for (let k = 1; k <= 11; k++) {
      const pw = 'Matkhau123';
      reg.push(await call(page, 'POST', '/api/auth/register', { displayName: `Cô Đăng Ký ${k}`, email: freshEmail('nfr5'), password: pw, passwordConfirm: pw }));
      await call(page, 'POST', '/api/auth/logout');
    }
    for (const r of reg.slice(0, 10)) expect(r.status).toBe(201);
    expect(reg[10]!.status).toBeGreaterThanOrEqual(400);
    expect(reg[10]!.body.error.message).toBe(TOO_MANY);

    // 2. 51 wrong sign-ins (different e-mails) then a right one
    const wrong: { status: number; body: any }[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
    for (let k = 1; k <= 51; k++) wrong.push(await loginApi(page, freshEmail('sai'), 'SaiMatKhau9'));
    for (const r of wrong.slice(0, 50)) expect(r.body.error.message).toBe('Email hoặc mật khẩu không đúng.');
    expect(wrong[50]!.body.error.message).toBe(TOO_MANY);
    const right = await loginApi(page, SEED_GV.email, SEED_GV.password);
    expect(right.status).toBeGreaterThanOrEqual(400);
    expect(right.body.error.message).toBe(TOO_MANY);
  } finally {
    // 3. reset the counters for the next tests
    await clearThrottles(page);
  }
  await ctx.close();
});
