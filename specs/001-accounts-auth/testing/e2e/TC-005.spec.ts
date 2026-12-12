import { test, expect, type Locator } from '@playwright/test';
import { call, clearThrottles, evidence, freshEmail, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

const RULES = 'Mật khẩu phải có 8–64 ký tự, gồm ít nhất một chữ cái và một chữ số.';

async function rulesAre(rules: Locator, len: boolean, mix: boolean) {
  const lenRule = rules.getByRole('listitem').filter({ hasText: '8–64 ký tự' });
  const mixRule = rules.getByRole('listitem').filter({ hasText: 'Có ít nhất một chữ cái và một chữ số' });
  await expect(lenRule).toContainText(len ? /— đạt/ : /— chưa đạt/);
  if (len) await expect(lenRule).not.toContainText('chưa đạt');
  await expect(mixRule).toContainText(mix ? /— đạt/ : /— chưa đạt/);
  if (mix) await expect(mixRule).not.toContainText('chưa đạt');
}

test('[001:AC-2.3] TC-005 Quy tắc mật khẩu đổi theo giá trị đang gõ; mật khẩu sai quy tắc bị từ chối', async ({ page }) => {
  await page.goto('/dang-ky');
  const pw = page.getByRole('textbox', { name: 'Mật khẩu', exact: true });
  const rules = page.getByRole('list', { name: 'Quy tắc mật khẩu' });
  await expect(rules.getByRole('listitem')).toHaveCount(2);

  await pw.pressSequentially('abc');
  await rulesAre(rules, false, false);
  await pw.pressSequentially('defgh'); // abcdefgh
  await rulesAre(rules, true, false);
  await pw.press('Backspace');
  await pw.pressSequentially('1'); // abcdefg1
  await rulesAre(rules, true, true);
  await evidence(page, 'TC-005', 1);

  await page.getByRole('textbox', { name: 'Họ tên', exact: true }).fill('Cô Quy Tắc');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(freshEmail('tc005'));

  // 2. no digit
  await pw.fill('abcdefgh');
  await page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('abcdefgh');
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(pw).toHaveAccessibleDescription(new RegExp(RULES.replace(/[.]/g, '\\.')));
  await expect(rules.getByRole('listitem')).toHaveCount(2);
  await evidence(page, 'TC-005', 2);

  // 3. 65 characters. (Server side for the record: the API refuses 65 characters with the rules message.)
  const long = 'a1'.repeat(32) + 'a';
  expect(long).toHaveLength(65);
  await clearThrottles(page);
  const api65 = await call(page, 'POST', '/api/auth/register', {
    displayName: 'Cô Quy Tắc',
    email: freshEmail('tc005api'),
    password: long,
    passwordConfirm: long,
  });
  expect.soft(api65.status).toBe(400);
  expect.soft(JSON.stringify(api65.body)).toContain(RULES);
  // The user types all 65 characters into the field and submits.
  await pw.fill('');
  await pw.pressSequentially(long);
  await expect.soft(pw, 'the field keeps what the user typed (65 characters)').toHaveValue(long);
  await page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill(long);
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(pw).toHaveAccessibleDescription(new RegExp(RULES.replace(/[.]/g, '\\.')));
  await expect(page).toHaveURL(/\/dang-ky$/);
  await evidence(page, 'TC-005', 3);
});
