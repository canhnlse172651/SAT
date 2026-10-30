import { test, expect } from '@playwright/test';
import { addItem, addLesson, asGv, createCurriculum, getLesson, lessonRow, publishLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-16.3] [002:AC-16.4] [002:AC-16.5] TC-065 trang bài học như S03, bộ như S11/S05, chọn thử đáp án, không nộp, không ghi nhận', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-065 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  const s1 = await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: { blocks: [{ type: 'text', text: '你好 nǐ hǎo' }] } });
  const s2 = await addItem(page, l.id, 'lesson', { title: 'Cảm ơn', content: { blocks: [{ type: 'text', text: '谢谢 xièxie — Cảm ơn' }] } });
  const s3 = await addItem(page, l.id, 'lesson', { title: 'Tạm biệt', content: { blocks: [{ type: 'text', text: '再见 zàijiàn — Tạm biệt' }] } });
  const questions = Array.from({ length: 7 }, (_, i) => ({
    type: 'mcq',
    prompt: `Câu hỏi số ${i + 1}?`,
    options: [`Đúng ${i + 1}`, `Sai ${i + 1}`],
    answer: 0,
  }));
  const e = await addItem(page, l.id, 'exercise', { title: 'Bộ 7 câu', content: { questions } });
  await publishLesson(page, l.id, [s1, s2, s3, e]);

  await page.goto(`/gv/giao-trinh/${c.id}`);
  await lessonRow(page, 'Bài 1').getByRole('button', { name: 'Xem như học viên: Bài 1' }).click();
  await expect(page).toHaveURL(/\/xem-truoc$/);
  await expect(page.getByRole('radiogroup', { name: 'Chế độ hiển thị' }).getByRole('radio', { name: 'Web' })).toHaveAttribute(
    'aria-checked',
    'true',
  );

  // B1: the lesson page of S03 — TOC sidebar with 3 entries, steps one after another, block content in full.
  const article = page.getByRole('article');
  const toc = article.getByRole('navigation', { name: 'Mục lục' });
  await expect(toc).toBeVisible();
  await expect(toc.getByRole('button')).toHaveText(['1. Chào hỏi', '2. Cảm ơn', '3. Tạm biệt']);
  await expect(article.getByRole('heading', { level: 2 })).toHaveText(['Chào hỏi', 'Cảm ơn', 'Tạm biệt']);
  await expect(article.getByText('你好 nǐ hǎo', { exact: true })).toBeVisible();
  await shot(page, 'TC-065', 1);

  // B2: the list of sets like S11, the set opened like S05 while doing it.
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  const row = page.getByRole('button', { name: /Bộ 7 câu/ });
  await expect(row).toContainText('1');
  await expect(row).toContainText('7 câu');
  await row.click();
  const set = page.getByRole('article', { name: 'Bộ 7 câu' });
  await expect(set.getByRole('navigation', { name: 'Bảng câu hỏi' }).getByRole('button')).toHaveCount(7);
  for (let n = 1; n <= 5; n++) await expect(set.getByText(`Câu ${n}/7`, { exact: true })).toBeVisible();
  await expect(set.getByText('Câu 6/7', { exact: true })).toHaveCount(0);
  const pager = set.getByRole('navigation', { name: 'Phân trang' });
  await expect(pager.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
  await expect(pager.getByRole('button', { name: 'Trang 2' })).toBeVisible();
  await set.getByRole('radio', { name: 'A Đúng 1' }).check();
  await expect(set.getByRole('radio', { name: 'A Đúng 1' })).toBeChecked();
  await pager.getByRole('button', { name: 'Trang sau' }).click();
  await expect(set.getByText('Câu 6/7', { exact: true })).toBeVisible();
  await expect(set.getByText('Câu 7/7', { exact: true })).toBeVisible();
  await expect(set.getByText('Câu 1/7', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Nộp/ })).toHaveCount(0);
  await expect(page.getByText(/Đáp án đúng|Đúng rồi|Sai rồi|Điểm của bạn/i)).toHaveCount(0);
  await shot(page, 'TC-065', 2);

  // B3: back to the list.
  await set.getByRole('button', { name: 'Về danh sách bộ bài tập' }).click();
  await expect(page.getByRole('button', { name: /Bộ 7 câu/ })).toBeVisible();
  await expect(page.getByRole('article', { name: 'Bộ 7 câu' })).toHaveCount(0);

  // B4: leave T21 and come back — the trial choice is gone.
  await page.getByRole('button', { name: 'Thoát xem trước' }).click();
  await expect(page).toHaveURL(new RegExp(`/gv/giao-trinh/${c.id}$`));
  await lessonRow(page, 'Bài 1').getByRole('button', { name: 'Xem như học viên: Bài 1' }).click();
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  await page.getByRole('button', { name: /Bộ 7 câu/ }).click();
  await expect(page.getByRole('radio', { name: 'A Đúng 1' })).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'Câu 1 · chưa trả lời' })).toBeVisible();

  // B5: nothing was recorded — the set has no learning data and T07 still offers to delete it.
  expect((await getLesson(page, l.id)).items.find((i: { id: string }) => i.id === e).hasLearningData).toBe(false);
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/thu-cong`);
  await page.getByRole('region', { name: /Bộ bài tập 1/ }).getByRole('button', { name: 'Xóa', exact: true }).click();
  const confirm = page.getByRole('alertdialog').or(page.getByRole('dialog'));
  await expect(confirm.getByText('Xóa “Bộ 7 câu”?')).toBeVisible();
  await expect(confirm.getByRole('button', { name: 'Xóa', exact: true })).toBeEnabled();
  await shot(page, 'TC-065', 3);
  await confirm.getByRole('button', { name: 'Hủy' }).click();
});
