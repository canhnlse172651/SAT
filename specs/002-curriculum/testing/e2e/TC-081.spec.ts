import { test, expect } from '@playwright/test';
import { addLesson, asGv, createCurriculum, getLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-9.2] TC-081 xuất bản bộ có Tiêu đề trống: chặn lưu của 005 trước, rồi "Không thể xuất bản" khi chưa hoàn chỉnh', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-081 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');

  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/thu-cong`);
  // E1 just added at T07 (Tiêu đề empty, untouched sample question).
  await page.getByRole('button', { name: 'Thêm bộ bài tập' }).click();
  const set = page.getByRole('region', { name: 'Bộ bài tập 1' });
  await expect(set).toBeVisible();

  await set.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await expect(set.getByText('Chưa lưu được: Tiêu đề bắt buộc, tối đa 150 ký tự', { exact: true })).toBeVisible();
  await expect(set.getByText('Nháp', { exact: true })).toBeVisible();
  await expect(page.getByText(/Không thể xuất bản/)).toHaveCount(0);
  await shot(page, 'TC-081', 1);

  await set.getByRole('textbox', { name: 'Tiêu đề' }).fill('Bộ thử');
  await set.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await shot(page, 'TC-081', 2);
  // {lý do} is 005's own message for the incomplete set.
  await expect(page.getByText(/^Không thể xuất bản — Chưa hoàn chỉnh: .+/).first()).toBeVisible();
  await expect(set.getByText('Nháp', { exact: true })).toBeVisible();
  expect((await getLesson(page, l.id)).items.filter((i: { status: string }) => i.status !== 'draft')).toHaveLength(0);
});
