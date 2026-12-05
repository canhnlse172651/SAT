import { expect, test } from '@playwright/test';
import { S25, closeOpened, evidence, newPage, newWorkspace, api, passwordOf, signInA01, stepChip, voc30 } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.4] TC-004 Chưa đăng nhập mở S25 → A01 với returnTo, đăng nhập xong mở lại S25', async () => {
  const w = await newWorkspace();
  await voc30(w.page);
  const email = `hv+${Date.now()}@sat.dev`;
  const s = await api<{ id: string }>(w.page, 'POST', '/api/students', { displayName: 'HV QA đăng nhập', email });
  await api(w.page, 'POST', `/api/students/${s.id}/activate`);
  const pw = await passwordOf(w.page, email);
  const { page } = await newPage();
  await page.goto(S25);
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=/, { timeout: 20_000 });
  expect(decodeURIComponent(page.url())).toContain(`returnTo=${S25}`);
  await evidence(page, 'TC-004', 1);
  await signInA01(page, email, pw);
  await expect(page).toHaveURL(new RegExp(`${S25}$`), { timeout: 20_000 });
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await evidence(page, 'TC-004', 2);
});
