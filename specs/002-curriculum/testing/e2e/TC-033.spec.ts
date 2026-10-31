import { test, expect } from '@playwright/test';
import { addItem, addLesson, asGv, createCurriculum, getLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-9.1] [002:AC-9.2] TC-033 xuất bản một mục: chưa hoàn chỉnh bị từ chối, lưu + xuất bản ngay', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-033 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  // B1: empty step (no name, empty Văn bản block). E1: has a Tiêu đề but no question at all.
  const b1 = await addItem(page, l.id, 'lesson');
  const e1 = await addItem(page, l.id, 'exercise', { title: 'E1', content: { questions: [] } });
  const before = (await getLesson(page, l.id)).items.find((i: { id: string }) => i.id === b1);

  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  const step = page.getByRole('region', { name: 'Bước học 1' });
  await step.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  // {lý do} = 004's message verbatim ("chưa có tên bước học" when the step has no name).
  await expect(
    page.getByText('Không thể xuất bản — Chưa hoàn chỉnh: chưa có tên bước học', { exact: true }),
  ).toBeVisible();
  await expect(step.getByText('Nháp', { exact: true })).toBeVisible();
  const still = (await getLesson(page, l.id)).items.find((i: { id: string }) => i.id === b1);
  expect(still.version).toBe(before.version);
  expect(still.status).toBe('draft');
  await shot(page, 'TC-033', 1);

  await step.getByRole('textbox', { name: 'Nội dung khối 1' }).fill('你好 nǐ hǎo — Xin chào');
  await step.getByRole('textbox', { name: 'Tên bước học' }).fill('Chào hỏi');
  await step.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByText(/^Đã xuất bản · Đã lưu lúc \d{2}:\d{2}$/)).toBeVisible();
  await expect(step.getByText('Đã xuất bản', { exact: true })).toBeVisible();
  const published = (await getLesson(page, l.id)).items.find((i: { id: string }) => i.id === b1);
  expect(published.status).toBe('published');
  expect(published.title).toBe('Chào hỏi');
  expect(JSON.stringify(published.content.blocks[0])).toContain('你好 nǐ hǎo — Xin chào');

  await page.getByRole('tab', { name: /Bài tập/ }).click();
  const set = page.getByRole('region', { name: 'Bộ bài tập 1' });
  await set.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await shot(page, 'TC-033', 2);
  // {lý do} = 005's message verbatim for a set without questions (005 AC-12.5).
  await expect(
    page.getByText('Không thể xuất bản — Chưa hoàn chỉnh: Bộ bài tập cần ít nhất 1 câu hỏi để xuất bản', { exact: true }),
  ).toBeVisible();
  await expect(set.getByText('Nháp', { exact: true })).toBeVisible();
  expect((await getLesson(page, l.id)).items.find((i: { id: string }) => i.id === e1).status).toBe('draft');
});
