import { test, expect } from '@playwright/test';
import { addLesson, asGv, createCurriculum, getLesson, ok, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-7.9] TC-087 đủ 30 bước học: không tạo, không mở hộp thoại, báo giới hạn', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-087 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  for (let i = 0; i < 30; i++) await ok(page, 'POST', `/lessons/${l.id}/items`, { section: 'lesson' });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 30' })).toBeAttached();
  await expect(page.getByRole('tab', { name: /^Bài học/ })).toHaveText(/30/);

  const add = page.getByRole('button', { name: 'Thêm bước học' });
  await expect(add).toBeEnabled();
  await add.click();
  await expect(page.getByText('Mỗi bài có tối đa 30 bước học.', { exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('tab', { name: /^Bài học/ })).toHaveText(/30/);
  await expect(page.getByRole('region', { name: /^Bước học \d+$/ })).toHaveCount(30);
  const saved = await getLesson(page, l.id);
  expect(saved.items.filter((i: { section: string }) => i.section === 'lesson')).toHaveLength(30);
  await shot(page, 'TC-087', 1);
});
