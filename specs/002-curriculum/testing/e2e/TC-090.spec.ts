import { test, expect, type Page } from '@playwright/test';
import {
  READY_SET,
  READY_STEP,
  addItem,
  addLesson,
  asGv,
  createCurriculum,
  getLesson,
  publishLesson,
  shot,
  uid,
} from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

/** Precondition "Như TC-088". */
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

test('[002:AC-21.3] [002:AC-9.1] [002:AC-9.2] TC-090 Xuất bản trên dòng của tab Nháp: thành công và bị chặn', async ({
  page,
}) => {
  await asGv(page);
  const { c, l } = await draftsLesson(page, 'TC-090');
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 3' })).toBeVisible();
  await page.getByRole('tab', { name: /^Nháp/ }).click();
  const panel = page.getByRole('tabpanel');

  // B1
  await panel.getByRole('listitem', { name: 'Bước 2 · Từ vựng' }).getByRole('button', { name: 'Xuất bản' }).click();
  await expect(page.getByText(/^Đã xuất bản · Đã lưu lúc \d{2}:\d{2}$/).first()).toBeVisible();
  await expect(panel.getByRole('listitem', { name: 'Bước 2 · Từ vựng' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: /^Nháp/ })).toHaveText(/^Nháp\s*2$/);

  // B2: the set without questions is refused with the 005 reason; the row stays, the set stays Nháp.
  const setRow = panel.getByRole('listitem', { name: 'Bộ 2 · Luyện nghe' });
  await setRow.getByRole('button', { name: 'Xuất bản' }).click();
  await expect(page.getByText(/^Không thể xuất bản — Chưa hoàn chỉnh: .+/).first()).toBeVisible();
  await expect(setRow).toBeVisible();
  await expect(page.getByRole('tab', { name: /^Nháp/ })).toHaveText(/^Nháp\s*2$/);
  const saved = await getLesson(page, l.id);
  const set = saved.items.find((i: { title: string }) => i.title === 'Luyện nghe');
  expect(set.status).toBe('draft');
  expect(saved.items.find((i: { title: string }) => i.title === 'Từ vựng').status).toBe('published');
  await shot(page, 'TC-090', 1);
});
