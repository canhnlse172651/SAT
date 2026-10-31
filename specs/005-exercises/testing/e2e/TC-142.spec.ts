import { expect, test } from '@playwright/test';
import { T09, draftSet, evidence, gvPage, itemOf, newCurriculum, newLesson, set, setBlock, translate } from './helpers';

test('[005:AC-25.2] TC-142 an incomplete "Dịch câu" question blocks publishing', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  // A new "Dịch câu" question as question 1: no sentence, one empty answer.
  const setId = await draftSet(page, les.id, 'Dịch', set([translate('', [''])]));
  await page.goto(T09(cur.id, les.id));
  const block = setBlock(page, 1);
  const q1 = block.getByRole('region', { name: 'Câu 1', exact: true });
  const answer1 = q1.getByRole('textbox', { name: 'Đáp án 1' });

  // 1. Empty sentence, "Xuất bản": incomplete, publishing blocked with "Câu 1: Hãy nhập câu cần dịch".
  await block.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await expect(q1.getByText('Chưa hoàn chỉnh', { exact: true })).toBeVisible();
  await expect(q1.getByText('Hãy nhập câu cần dịch', { exact: true })).toBeVisible();
  await expect(q1.getByText('Đáp án 1 đang trống', { exact: true })).toBeVisible();
  const list = block.getByRole('alert').filter({ hasText: 'Không thể xuất bản — Chưa hoàn chỉnh:' });
  await expect(list).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: 'Câu 1: Hãy nhập câu cần dịch' })).toHaveCount(1);
  expect((await itemOf(page, les.id, setId)).status).toBe('draft');
  await evidence(page, 'TC-142', 1);
  // 2. Sentence typed, answer 1 still empty.
  await q1.getByLabel('Câu cần dịch').fill('Chúng tôi đều thích.');
  await expect(q1.getByText('Hãy nhập câu cần dịch', { exact: true })).toHaveCount(0);
  await expect(q1.getByText('Đáp án 1 đang trống', { exact: true })).toBeVisible();
  // 3. "women dou xihuan": no Hanzi.
  await answer1.fill('women dou xihuan');
  await answer1.blur();
  await expect(q1.getByText('Đáp án 1 phải có chữ Hán', { exact: true })).toBeVisible();
  await evidence(page, 'TC-142', 2);
  // 4. "我们都喜欢": no error left, publishing works.
  await answer1.fill('我们都喜欢');
  await answer1.blur();
  await expect(q1.getByText('Đáp án 1 phải có chữ Hán', { exact: true })).toHaveCount(0);
  await expect(q1.getByText('Chưa hoàn chỉnh', { exact: true })).toHaveCount(0);
  await block.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await expect.poll(async () => (await itemOf(page, les.id, setId)).status).toBe('published');
  await expect(block.getByText('Đã xuất bản', { exact: true })).toBeVisible();
  await evidence(page, 'TC-142', 3);
});
