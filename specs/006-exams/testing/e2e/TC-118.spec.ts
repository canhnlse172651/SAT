import { expect, test } from '@playwright/test';
import { card, evidence, freshStudents, gvPage, hvPage, newClass, scheduledExam, startOnScreen, timerSeconds, uid } from './helpers';

test('[006:AC-9.6] TC-118 "Tiếp tục làm bài" and a reload reopen S08 in exam mode with the answer and the running clock', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-118 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  await startOnScreen(p, name);
  // Precondition: question 1 answered and saved.
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await expect(p.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d$/)).toBeVisible({ timeout: 10_000 });

  const examMode = async () => {
    await expect(p.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
    await expect(p.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
    await expect(p.getByRole('button', { name: 'Thoát', exact: true })).toBeVisible();
    await expect(p.getByRole('radio', { name: 'A Xin chào' })).toBeChecked();
    const a = await timerSeconds(p);
    await p.waitForTimeout(2_200);
    const b = await timerSeconds(p);
    expect(b, 'the countdown keeps running').toBeLessThan(a);
    return b;
  };

  // 1. "Thoát" → "Thoát".
  await p.getByRole('button', { name: 'Thoát', exact: true }).click();
  await p.getByRole('alertdialog', { name: 'Thoát bài thi?' }).getByRole('button', { name: 'Thoát' }).click();
  await expect(p).toHaveURL(/\/hv\/bai-thi$/);
  // 2. "Tiếp tục làm bài" on S07.
  await card(p, name).getByRole('button', { name: 'Tiếp tục làm bài' }).click();
  const left2 = await examMode();
  expect(left2).toBeLessThan(45 * 60);
  // 3. Reload S08.
  await p.reload();
  const left3 = await examMode();
  expect(left3).toBeLessThan(left2);
  await evidence(p, 'TC-118');
});
