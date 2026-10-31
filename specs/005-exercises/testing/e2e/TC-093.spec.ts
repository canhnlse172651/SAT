/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import {
  T06, T21, api, boardNo, boardOf, evidence, gvPage, mcqs, newClass, newCurriculum, newLesson, pagerItems, pagerOf, publishLesson,
  publishedSet, publishedStep, set, setDeadline, shownCounts, studentIds, vnToday,
} from './helpers';

test('[005:AC-18.6] TC-093 T21 shows the sets as the HV sees them, nothing recorded', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id, 'Bài xem trước');
  const step = await publishedStep(page, les.id, 'Bước chào');
  const x = await publishedSet(page, les.id, 'Bộ X', set(mcqs(7), 'Hướng dẫn X', step));
  await publishedSet(page, les.id, 'Bộ Y', set(mcqs(3)));
  await publishLesson(page, les.id);
  const cls = await newClass(page, cur.id, await studentIds(page));
  await setDeadline(page, cls.id, x, vnToday(1));

  // 1. T06 → "Xem như học viên", tab Bài tập: the list of sets as on S11, no deadline / status line.
  await page.goto(T06(cur.id));
  await page.getByRole('button', { name: 'Xem như học viên: Bài xem trước' }).or(page.getByRole('link', { name: 'Xem như học viên: Bài xem trước' })).click();
  await expect(page).toHaveURL(new RegExp(`${T21(cur.id, les.id)}$`));
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  const panel = page.getByRole('tabpanel');
  const openX = panel.getByRole('button', { name: /Bộ X/ });
  const openY = panel.getByRole('button', { name: /Bộ Y/ });
  await expect(openX).toContainText('7 câu');
  await expect(openY).toContainText('3 câu');
  for (const t of [/Hạn nộp/, /Hạn hôm nay/, /Nộp muộn/, /Quá hạn/, /Chưa mở/]) await expect(page.getByText(t)).toHaveCount(0);
  await evidence(page, 'TC-093', 1);

  // 2. X as on S05 while doing it.
  await openX.click();
  await expect(panel.getByRole('heading', { name: 'Bộ X' })).toBeVisible();
  await expect(panel.getByText('Hướng dẫn X')).toBeVisible();
  await expect(panel.getByText('Luyện cho: Bước chào')).toBeVisible();
  await expect(panel.getByText(/^7 câu · Tổng điểm 7$/)).toBeVisible();
  await expect(shownCounts(panel)).toHaveText(['Câu 1/7', 'Câu 2/7', 'Câu 3/7', 'Câu 4/7', 'Câu 5/7']);
  await expect(boardOf(panel).getByRole('button')).toHaveCount(7);
  expect(await pagerItems(panel)).toEqual(['Trang trước!', 'Trang 1*', 'Trang 2', 'Trang sau']);
  // 3. Answers can be tried; Q6 on the board opens page 2; no "Nộp bài".
  const a1 = panel.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio', { name: /^A\s*Đúng/ });
  await a1.click();
  await expect(a1).toBeChecked();
  await boardNo(panel, 6).click();
  await expect(shownCounts(panel)).toHaveText(['Câu 6/7', 'Câu 7/7']);
  await expect(page.getByRole('button', { name: 'Nộp bài' })).toHaveCount(0);
  for (const t of [/Hạn nộp/, /Hạn hôm nay/, /Nộp muộn/, /Quá hạn/, /Chưa mở/]) await expect(page.getByText(t)).toHaveCount(0);
  await evidence(page, 'TC-093', 2);
  // 4. "Về danh sách bộ bài tập", Y: one page, no pager.
  await panel.getByRole('button', { name: 'Về danh sách bộ bài tập' }).or(panel.getByRole('link', { name: 'Về danh sách bộ bài tập' })).click();
  await openY.click();
  await expect(panel.getByRole('heading', { name: 'Bộ Y' })).toBeVisible();
  await expect(shownCounts(panel)).toHaveText(['Câu 1/3', 'Câu 2/3', 'Câu 3/3']);
  await expect(pagerOf(panel)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Nộp bài' })).toHaveCount(0);
  await evidence(page, 'TC-093', 3);
  // Nothing recorded.
  const counts = await api<any>(page, 'GET', `/api/exercises/lessons/${les.id}/sets`);
  expect(counts.sets.every((s: any) => s.submissions === 0)).toBe(true);
  const subs = await api<any>(page, 'GET', `/api/exercises/classes/${cls.id}/sets/${x}/submissions`);
  expect(subs.items).toHaveLength(0);
});
