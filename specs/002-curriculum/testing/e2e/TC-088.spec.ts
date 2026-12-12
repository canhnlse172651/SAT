import { test, expect, type Page } from '@playwright/test';
import { READY_SET, READY_STEP, addItem, addLesson, asGv, createCurriculum, publishLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

/**
 * Precondition of TC-088 (also TC-089 … TC-093): a published Bài with step 1 published, step 2 Nháp "Từ vựng" (ready),
 * step 3 Nháp without a name, set 1 published, set 2 Nháp "Luyện nghe" without questions.
 */
async function draftsLesson(page: Page, tc: string) {
  const c = await createCurriculum(page, `${tc} ${uid()}`, 1);
  const l = await addLesson(page, c.id, `Bài ${tc} ${uid()}`);
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP, publish: true });
  await addItem(page, l.id, 'exercise', { title: 'Bộ 1', content: READY_SET, publish: true });
  await publishLesson(page, l.id, []);
  await addItem(page, l.id, 'lesson', { title: 'Từ vựng', content: READY_STEP });
  await addItem(page, l.id, 'lesson');
  await addItem(page, l.id, 'exercise', { title: 'Luyện nghe', content: { questions: [] } });
  return { c, l };
}

test('[002:AC-7.11] [002:AC-21.1] [002:AC-21.2] [002:AC-21.6] TC-088 tab Nháp liệt kê mục Nháp theo phần, trạng thái trống', async ({
  page,
}) => {
  await asGv(page);
  const { c, l } = await draftsLesson(page, 'TC-088');
  const l2 = await addLesson(page, c.id, 'Bài phụ');
  await addItem(page, l2.id, 'lesson', { title: 'Ôn', content: READY_STEP, publish: true });

  // B1: three tabs in order with counts.
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 3' })).toBeVisible();
  await expect(page.getByRole('tab')).toHaveText([/^Bài học\s*3$/, /^Bài tập\s*2$/, /^Nháp\s*3$/]);

  // B2
  await page.getByRole('tab', { name: /^Nháp/ }).click();
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByRole('heading')).toHaveText(['Bài học', 'Bài tập']);
  await expect(panel.getByRole('listitem')).toHaveCount(3);
  const rows = panel.getByRole('listitem');
  await expect(rows.nth(0)).toHaveAccessibleName('Bước 2 · Từ vựng');
  await expect(rows.nth(1)).toHaveAccessibleName('Bước 3 · Chưa có tên');
  await expect(rows.nth(2)).toHaveAccessibleName('Bộ 2 · Luyện nghe');
  await expect(rows.nth(0).getByText('Sẵn sàng xuất bản', { exact: true })).toBeVisible();
  await expect(rows.nth(1).getByText(/^Chưa sẵn sàng: .+/)).toBeVisible();
  await expect(rows.nth(2).getByText(/^Chưa sẵn sàng: .+/)).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await expect(rows.nth(i)).toContainText(/\d{2}:\d{2} \d{2}\/\d{2}\/\d{4}/);
    for (const name of ['Sửa', 'Xuất bản', 'Xóa']) {
      await expect(rows.nth(i).getByRole('button', { name, exact: true })).toBeVisible();
    }
  }
  await expect(panel.getByRole('button', { name: 'Xuất bản… (3 Nháp)' })).toBeVisible();
  await shot(page, 'TC-088', 1);

  // B3: second Bài without Nháp items.
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l2.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 1' })).toBeVisible();
  await page.getByRole('tab', { name: /^Nháp/ }).click();
  await expect(page.getByRole('tabpanel').getByText('Bài không có mục Nháp nào.', { exact: true })).toBeVisible();
  await expect(page.getByRole('tabpanel').getByRole('heading')).toHaveCount(0);
  await expect(page.getByRole('tabpanel').getByRole('listitem')).toHaveCount(0);
  await shot(page, 'TC-088', 2);
});
