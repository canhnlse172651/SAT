import { expect, test } from '@playwright/test';
import { evidence, freshStudents, gvPage, hvPage, newClass, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-9.11] TC-121 a manual or automatic submission ends exam mode: result / notice with the tab bar', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await gvPage(browser);
  const [h1, h2] = await freshStudents(page, 2);
  const A = await newClass(page, [h1!, h2!]);
  const name = `TC-121 ${uid()}`;
  // Duration 1 minute (the second HV waits for the time-out on S08).
  await scheduledExam(page, { name, classIds: [A.id], dur: 1 });

  // 1. HV1: "Nộp bài" → confirm.
  const a = await hvPage(browser, h1!);
  const p = a.page;
  await startOnScreen(p, name);
  await expect(p.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await p.getByRole('button', { name: 'Nộp bài' }).click();
  await p.getByRole('alertdialog', { name: 'Nộp bài thi?' }).getByRole('button', { name: 'Nộp bài' }).click();
  await expect(p.getByText(/^\d+\/100$/).first()).toBeVisible();
  await expect(p.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  await expect(p.getByRole('button', { name: 'Thoát', exact: true })).toHaveCount(0);
  await evidence(p, 'TC-121', 1);

  // 2. HV2 waits on S08 until the time is up.
  const b = await hvPage(browser, h2!);
  const q = b.page;
  await startOnScreen(q, name);
  await expect(q.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
  await expect(q.getByText(/^Hết giờ — bài thi đã được nộp tự động lúc \d\d:\d\d$/)).toBeVisible({ timeout: 90_000 });
  await expect(q.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  await expect(q.getByRole('button', { name: 'Thoát', exact: true })).toHaveCount(0);
  await evidence(q, 'TC-121', 2);
});
