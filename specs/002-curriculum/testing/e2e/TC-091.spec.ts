import { test, expect } from '@playwright/test';
import { READY_STEP, addItem, addLesson, asGv, createCurriculum, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-21.4] [002:AC-12.1] TC-091 Xóa trên dòng của tab Nháp đánh số lại các dòng còn lại', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-091 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP, publish: true });
  await addItem(page, l.id, 'lesson', { title: 'A', content: READY_STEP });
  await addItem(page, l.id, 'lesson', { title: 'B', content: READY_STEP });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 3' })).toBeVisible();

  await page.getByRole('tab', { name: /^Nháp/ }).click();
  const panel = page.getByRole('tabpanel');
  await panel.getByRole('listitem', { name: 'Bước 2 · A' }).getByRole('button', { name: 'Xóa' }).click();
  const confirm = page.getByRole('alertdialog', { name: 'Xóa “A”?' });
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect(confirm).toHaveCount(0);

  await expect(panel.getByRole('listitem', { name: 'Bước 2 · A' })).toHaveCount(0);
  await expect(panel.getByRole('listitem')).toHaveCount(1);
  await expect(panel.getByRole('listitem').first()).toHaveAccessibleName('Bước 2 · B');
  await expect(page.getByRole('tab', { name: /^Nháp/ })).toHaveText(/^Nháp\s*1$/);
  await expect(page.getByRole('tab', { name: /^Bài học/ })).toHaveText(/^Bài học\s*2$/);
  await shot(page, 'TC-091', 1);
});
