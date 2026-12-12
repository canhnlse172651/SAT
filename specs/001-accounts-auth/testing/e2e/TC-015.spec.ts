import { test, expect } from '@playwright/test';
import { clearThrottles, evidence, freshEmail, GV_VIEW, newStudent, seedGvPage, signIn } from './helpers';

test.use({ viewport: GV_VIEW });

const WRONG = 'Email hoặc mật khẩu không đúng.';
const LOCKED = 'Bạn đã nhập sai quá 5 lần. Vui lòng thử lại sau 15 phút.';

test('[001:AC-4.3] TC-015 Tạm khóa như nhau với e-mail không tồn tại và HV chưa kích hoạt', async ({ page, browser }) => {
  const { ctx, page: gv } = await seedGvPage(browser);
  const pending = await newStudent(gv);
  await ctx.close();
  await page.goto('/dang-nhap');
  await clearThrottles(page);
  let n = 0;
  for (const email of [freshEmail('khongco'), pending.email]) {
    for (let k = 1; k <= 6; k++) {
      await signIn(page, email, `SaiMatKhau${k}`);
      await expect(page.getByText(k < 5 ? WRONG : LOCKED)).toBeVisible();
      if (k < 5) await expect(page.getByText(LOCKED)).toHaveCount(0);
    }
    await evidence(page, 'TC-015', ++n);
  }
  await clearThrottles(page);
});
