/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { T09, draftSet, evidence, getLesson, gvPage, mcq, newCurriculum, newLesson, setBlock } from './helpers';

const SWITCH = 'Xáo thứ tự phương án';
const HINT = 'Mỗi học viên thấy phương án trắc nghiệm theo thứ tự riêng';

test('[005:AC-24.1] TC-131 "Xáo thứ tự phương án" per set: default off, saved, copied', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  // A set saved the way sets were saved before 2026-10-30: the content carries no shuffle flag at all.
  await draftSet(page, les.id, 'Xáo', {
    instructions: '',
    stepId: null,
    questions: [mcq('法律 nghĩa là gì?', [{ text: 'pháp luật', correct: true }, { text: 'kinh tế' }])],
  });

  // 1. Open T09 (edit-only: there is no separate "Chỉnh sửa" mode, AC-1.15).
  await page.goto(T09(cur.id, les.id));
  const xao = setBlock(page, 1);
  await expect(xao.getByLabel('Tiêu đề', { exact: true })).toHaveValue('Xáo');
  await expect(xao.getByRole('switch', { name: SWITCH })).toHaveAttribute('aria-checked', 'false');
  await expect(xao.getByText(HINT)).toBeVisible();
  // 2. "Thêm bộ bài tập": the new set has the switch too, off.
  await page.getByRole('button', { name: 'Thêm bộ bài tập' }).first().click();
  const fresh = setBlock(page, 2);
  await expect(fresh.getByRole('switch', { name: SWITCH })).toHaveAttribute('aria-checked', 'false');
  await expect(fresh.getByText(HINT)).toBeVisible();
  await evidence(page, 'TC-131', 1);
  // 3. Switch it on for "Xáo", "Lưu nháp", reload: still on.
  await xao.getByRole('switch', { name: SWITCH }).click();
  await expect(xao.getByRole('switch', { name: SWITCH })).toHaveAttribute('aria-checked', 'true');
  await xao.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(xao.getByText(/^Đã lưu lúc/)).toBeVisible();
  await page.reload();
  await expect(setBlock(page, 1).getByRole('switch', { name: SWITCH })).toHaveAttribute('aria-checked', 'true');
  await expect(setBlock(page, 2).getByRole('switch', { name: SWITCH })).toHaveAttribute('aria-checked', 'false');
  // 4. "Nhân bản" on "Xáo": the copy "Xáo (bản sao)" is on as well.
  await setBlock(page, 1).getByRole('button', { name: 'Nhân bản' }).click();
  const copy = setBlock(page, 2);
  await expect(copy.getByLabel('Tiêu đề', { exact: true })).toHaveValue('Xáo (bản sao)');
  await expect(copy.getByRole('switch', { name: SWITCH })).toHaveAttribute('aria-checked', 'true');
  await evidence(page, 'TC-131', 2);
  const sets = (await getLesson(page, les.id)).items.filter((i: any) => i.section === 'exercise');
  expect(sets.map((i: any) => [i.title, i.content.shuffleOptions])).toEqual([
    ['Xáo', true],
    ['Xáo (bản sao)', true],
    ['', false],
  ]);
});
