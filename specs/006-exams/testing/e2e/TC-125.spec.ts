import { expect, test } from '@playwright/test';
import { card, evidence, freshStudents, gvPage, hvPage, newClass, posButton, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-10.9] TC-125 the browser back action stays on S08 and asks "Thoát bài thi?"', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-125 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  // Precondition: S07 → lobby → "Bắt đầu làm bài" (the S07 entry is in the history); on question 2.
  await startOnScreen(p, name);
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  await expect(posButton(p)).toHaveText('Câu 2/3');
  const url = p.url();
  const dialog = p.getByRole('alertdialog', { name: 'Thoát bài thi?' });

  // 1. Browser back.
  await p.goBack();
  await expect(dialog).toBeVisible();
  expect(p.url()).toBe(url);
  await expect(p.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await evidence(p, 'TC-125', 1);
  // 2. "Ở lại".
  await dialog.getByRole('button', { name: 'Ở lại' }).click();
  await expect(dialog).toHaveCount(0);
  expect(p.url()).toBe(url);
  await expect(posButton(p)).toHaveText('Câu 2/3');
  await expect(p.getByRole('region', { name: 'Câu 2' })).toBeVisible();
  // 3. Back again, "Thoát" → S07 as in TC-124.
  await p.goBack();
  await expect(dialog).toBeVisible();
  expect(p.url()).toBe(url);
  await dialog.getByRole('button', { name: 'Thoát' }).click();
  await expect(p).toHaveURL(/\/hv\/bai-thi$/);
  await expect(p.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  await expect(card(p, name).getByText(/^Đang làm · còn \d{1,2}:\d\d(:\d\d)?$/)).toBeVisible();
  await expect(card(p, name).getByRole('button', { name: 'Tiếp tục làm bài' })).toBeVisible();
  await evidence(p, 'TC-125', 2);
});
