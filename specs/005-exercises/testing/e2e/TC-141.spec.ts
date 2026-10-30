import { expect, test } from '@playwright/test';
import { T09, draftSet, evidence, gvPage, mcq, newCurriculum, newLesson, set, setBlock, setContent } from './helpers';

test('[005:AC-2.1] [005:AC-25.1] TC-141 composing a "Dịch câu" question', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const q = (p: string) => mcq(p, [{ text: 'A', correct: true }, { text: 'B' }]);
  const setId = await draftSet(page, les.id, 'Dịch', set([q('Câu một?'), q('Câu hai?')]));
  await page.goto(T09(cur.id, les.id));
  const block = setBlock(page, 1);

  // 1. "Thêm câu hỏi": exactly 10 kinds, in this order.
  await block.getByRole('button', { name: 'Thêm câu hỏi' }).click();
  await expect(page.getByRole('menu', { name: 'Dạng câu hỏi' }).getByRole('menuitem')).toHaveText([
    'Trắc nghiệm',
    'Trắc nghiệm từ vựng – Chọn nghĩa',
    'Trắc nghiệm từ vựng – Chọn chữ Hán',
    'Trắc nghiệm từ vựng – Chọn pinyin',
    'Điền chỗ trống',
    'Nối cặp',
    'Sắp xếp từ thành câu',
    'Viết chữ Hán theo pinyin',
    'Dịch câu',
    'Đọc hiểu',
  ]);
  await evidence(page, 'TC-141', 1);
  // 2. "Dịch câu": "Câu 3 · Dịch câu", 1 point, one empty answer.
  await page.getByRole('menuitem', { name: 'Dịch câu' }).click();
  await expect(block.getByText('Câu 3 · Dịch câu')).toBeVisible();
  const q3 = block.getByRole('region', { name: 'Câu 3', exact: true });
  await expect(q3.getByRole('textbox', { name: 'Điểm', exact: true })).toHaveValue('1');
  const answers = q3.getByRole('textbox', { name: /^Đáp án \d+$/ });
  await expect(answers).toHaveCount(1);
  await expect(answers.first()).toHaveValue('');
  // 3. Sentence, hint, answer 1, "Thêm đáp án" → answer 2.
  await q3.getByLabel('Câu cần dịch').fill('Hai chúng tôi đều thích xem phim truyền hình.');
  await q3.getByLabel('Gợi ý (tùy chọn)').fill('俩 = hai');
  await q3.getByRole('textbox', { name: 'Đáp án 1' }).fill('我们俩都喜欢看电视剧。');
  await q3.getByRole('button', { name: 'Thêm đáp án' }).click();
  await q3.getByRole('textbox', { name: 'Đáp án 2' }).fill('我们两个人都喜欢看电视剧。');
  // 4. Up to 5 answers, then "Thêm đáp án" adds no more; 201 characters into Gợi ý and Đáp án 1 → 200 kept; one line each.
  for (let k = 3; k <= 5; k++) await q3.getByRole('button', { name: 'Thêm đáp án' }).click();
  await expect(answers).toHaveCount(5);
  await expect(q3.getByRole('button', { name: 'Thêm đáp án' })).toBeDisabled();
  await q3.getByRole('button', { name: 'Thêm đáp án' }).click({ force: true });
  await expect(answers).toHaveCount(5);
  const long = '好'.repeat(201);
  for (const box of [q3.getByLabel('Gợi ý (tùy chọn)'), q3.getByRole('textbox', { name: 'Đáp án 1' })]) {
    await box.fill('');
    await box.focus();
    await page.keyboard.insertText(long);
    expect((await box.inputValue()).length).toBe(200);
    expect(await box.evaluate((el) => el.tagName)).toBe('INPUT');
  }
  await evidence(page, 'TC-141', 2);
  // Back to the intended content: answers 3–5 removed, hint and answer 1 typed again.
  for (let k = 5; k >= 3; k--) await q3.getByRole('button', { name: `Xóa đáp án ${k}` }).click();
  await q3.getByLabel('Gợi ý (tùy chọn)').fill('俩 = hai');
  await q3.getByRole('textbox', { name: 'Đáp án 1' }).fill('我们俩都喜欢看电视剧。');
  // 5. "Lưu nháp", reload: everything kept.
  await block.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(block.getByText(/^Đã lưu lúc/)).toBeVisible();
  await page.reload();
  const r3 = setBlock(page, 1).getByRole('region', { name: 'Câu 3', exact: true });
  await expect(setBlock(page, 1).getByText('Câu 3 · Dịch câu')).toBeVisible();
  await expect(r3.getByLabel('Câu cần dịch')).toHaveValue('Hai chúng tôi đều thích xem phim truyền hình.');
  await expect(r3.getByLabel('Gợi ý (tùy chọn)')).toHaveValue('俩 = hai');
  await expect(r3.getByRole('textbox', { name: /^Đáp án \d+$/ })).toHaveCount(2);
  await expect(r3.getByRole('textbox', { name: 'Đáp án 1' })).toHaveValue('我们俩都喜欢看电视剧。');
  await expect(r3.getByRole('textbox', { name: 'Đáp án 2' })).toHaveValue('我们两个人都喜欢看电视剧。');
  await expect(r3.getByRole('textbox', { name: 'Điểm', exact: true })).toHaveValue('1');
  await evidence(page, 'TC-141', 3);
  const saved = (await setContent(page, les.id, setId)).questions[2];
  expect([saved.type, saved.prompt, saved.hint, saved.answers, saved.points]).toEqual([
    'translate',
    'Hai chúng tôi đều thích xem phim truyền hình.',
    '俩 = hai',
    ['我们俩都喜欢看电视剧。', '我们两个人都喜欢看电视剧。'],
    1,
  ]);
});
