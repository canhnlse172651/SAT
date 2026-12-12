import { expect, test } from '@playwright/test';
import { scheduledExam, startOnScreen } from '../../../006-exams/testing/e2e/helpers';
import { DESKTOP, classWithSet, closeOpened, evidence, gvPage, hvPage, installButton, newCtx, offerInstall } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.5] TC-014 no "Cài ứng dụng" on A01, A02, A03 (offer + iPhone) nor on full-window / focus screens S26, S24, S08', async ({ browser }) => {
  test.setTimeout(150_000);
  // 1. Mở A01, A02, A03 (khách, iPhone, có lời mời)
  const guest = await newCtx(browser, { device: 'iphone' });
  for (const [path, title] of [
    ['/dang-nhap', /Đăng nhập/],
    ['/dang-ky', /Đăng ký/],
    ['/quen-mat-khau', /Quên mật khẩu/],
  ] as const) {
    await guest.page.goto(path);
    await expect(guest.page).toHaveTitle(title);
    await offerInstall(guest.page);
    await guest.page.waitForTimeout(500);
    await expect(installButton(guest.page)).toHaveCount(0);
    await expect(guest.page.getByRole('link', { name: 'Cài ứng dụng' })).toHaveCount(0);
    await expect(guest.page.getByText('Cài ứng dụng')).toHaveCount(0);
    await evidence(guest.page, 'TC-014', path.slice(1));
  }
  // data: an exam open now for a class of the seeded HVs (S08 "đang làm bài thi")
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const exam = await scheduledExam(g.page, { classIds: [data.cls], dur: 45, closeAfter: 120 });
  // 2. Đăng nhập HV, mở S26 (Giải trí), S24 (Cửa hàng), S08 (đang làm bài thi)
  const h = await hvPage(browser, { device: 'iphone' }, data.students[0]);
  await h.page.goto('/hv');
  await expect(installButton(h.page)).toBeVisible(); // the button exists in the HV shell on this device
  await h.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await expect(h.page).toHaveURL(/\/giai-tri$/);
  await h.page.waitForTimeout(3000);
  await offerInstall(h.page);
  await h.page.waitForTimeout(500);
  await expect(installButton(h.page)).toHaveCount(0);
  await evidence(h.page, 'TC-014', 'S26');
  await h.page.goto('/tu-hoc/cua-hang');
  await expect(h.page).toHaveURL(/\/tu-hoc\/cua-hang$/);
  await h.page.waitForTimeout(3000);
  await offerInstall(h.page);
  await h.page.waitForTimeout(500);
  await expect(installButton(h.page)).toHaveCount(0);
  await evidence(h.page, 'TC-014', 'S24');
  await startOnScreen(h.page, exam.name);
  await offerInstall(h.page);
  await h.page.waitForTimeout(500);
  await expect(installButton(h.page)).toHaveCount(0);
  await evidence(h.page, 'TC-014', 'S08');
});
