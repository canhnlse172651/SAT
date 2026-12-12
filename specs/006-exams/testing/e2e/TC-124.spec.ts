import { expect, test } from '@playwright/test';
import { card, clockOf, evidence, freshStudents, gvPage, hvPage, newClass, scheduledExam, startOnScreen, timerSeconds, uid } from './helpers';

test('[006:AC-10.7] TC-124 "Thoát" → S07 with the tab bar and "Đang làm · còn …"; "Tiếp tục làm bài" resumes the same attempt', async ({
  browser,
}) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-124 ${uid()}`;
  const ex = await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  await startOnScreen(p, name);
  // Precondition: question 1 answered and saved.
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await expect(p.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d$/)).toBeVisible({ timeout: 10_000 });
  const endsAt = (await clockOf(p, ex.id)).endsAt as string;
  const browserDialogs: string[] = [];
  p.on('dialog', (d) => {
    browserDialogs.push(d.type());
    void d.dismiss();
  });

  // 1. "Thoát" → "Thoát".
  await p.getByRole('button', { name: 'Thoát', exact: true }).click();
  await p.getByRole('alertdialog', { name: 'Thoát bài thi?' }).getByRole('button', { name: 'Thoát' }).click();
  await expect(p).toHaveURL(/\/hv\/bai-thi$/);
  await expect(p.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  const row = card(p, name);
  await expect(row.getByText(/^Đang làm · còn \d{1,2}:\d\d(:\d\d)?$/)).toBeVisible();
  await expect(row.getByRole('button', { name: 'Tiếp tục làm bài' })).toBeVisible();
  expect(browserDialogs, 'no other leave warning').toEqual([]);
  await expect(p.getByRole('alertdialog')).toHaveCount(0);
  const rowLeft = (await row.getByText(/^Đang làm · còn/).innerText()).match(/còn ([\d:]+)/)![1]!;
  const rowSeconds = rowLeft.split(':').map(Number).reduce((s, x) => s * 60 + x, 0);
  await evidence(p, 'TC-124', 1);

  // 2. "Tiếp tục làm bài" after a few seconds.
  await p.waitForTimeout(3_000);
  await row.getByRole('button', { name: 'Tiếp tục làm bài' }).click();
  await expect(p.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await expect(p.getByRole('radio', { name: 'A Xin chào' })).toBeChecked();
  expect(await timerSeconds(p), 'time left went down with the elapsed time').toBeLessThan(rowSeconds - 2);
  expect((await clockOf(p, ex.id)).endsAt, 'same attempt, same end').toBe(endsAt);
  await evidence(p, 'TC-124', 2);
});
