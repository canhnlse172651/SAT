import { expect, test } from '@playwright/test';
import { T09, draftSet, evidence, gvPage, newCurriculum, newLesson, pid, set, setBlock } from './helpers';

const emptyCloze = (text: string) => ({ id: pid('q'), type: 'cloze', prompt: 'Điền vào chỗ trống', image: null, explanation: '', text, blanks: [] });

test('[005:AC-6.1] TC-156 "Đánh dấu chỗ trống" changes only its own set (BUG-01)', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await draftSet(page, les.id, 'Bộ A', set([emptyCloze('我是学生')]));
  await draftSet(page, les.id, 'Bộ B', set([emptyCloze('他是老师')]));
  await page.goto(T09(cur.id, les.id));
  const a = setBlock(page, 1);
  const b = setBlock(page, 2);
  await expect(a.getByRole('textbox', { name: 'Đoạn văn' })).toHaveValue('我是学生');

  // 1. On set B: select "老师" in "Đoạn văn", "Đánh dấu chỗ trống".
  const passage = b.getByRole('textbox', { name: 'Đoạn văn' });
  await passage.click();
  await page.keyboard.press('End');
  await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('Shift+ArrowLeft');
  expect(await passage.evaluate((e: HTMLTextAreaElement) => e.value.slice(e.selectionStart, e.selectionEnd))).toBe('老师');
  await b.getByRole('button', { name: 'Đánh dấu chỗ trống' }).click();

  // 2. Set B changed, set A not.
  await expect(passage).toHaveValue('他是[[1]]');
  await expect(b.getByRole('group', { name: 'Chỗ trống 1' })).toBeVisible();
  await expect(b.getByRole('textbox', { name: 'Chỗ trống 1 · đáp án 1' })).toHaveValue('老师');
  await expect(b.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await expect(a.getByRole('textbox', { name: 'Đoạn văn' })).toHaveValue('我是学生');
  await expect(a.getByRole('group', { name: /^Chỗ trống \d+$/ })).toHaveCount(0);
  await expect(a.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  await evidence(page, 'TC-156');
});
