import { test, expect } from '@playwright/test';
import { READY_SET, READY_STEP, addItem, addLesson, asGv, createCurriculum, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-7.12] TC-094 tab đang chọn của T07 nằm trong đường dẫn và giữ sau khi tải lại', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-094 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'Chào hỏi', content: READY_STEP });
  await addItem(page, l.id, 'exercise', { title: 'Bộ 1', content: READY_SET });
  let dialogs = 0;
  page.on('dialog', (d) => {
    dialogs++;
    void d.accept();
  });
  const base = `/gv/giao-trinh/${c.id}/bai/${l.id}`;
  await page.goto(`${base}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 1' })).toBeVisible();

  // B1: tab "Bài tập" → URL …/thu-cong (T09), no confirmation.
  await page.getByRole('tab', { name: /^Bài tập/ }).click();
  await expect(page).toHaveURL(new RegExp(`${base}/thu-cong$`));
  await expect(page.getByRole('alertdialog')).toHaveCount(0);

  // B2: reload → T07 opens on "Bài tập".
  await page.reload();
  await expect(page.getByRole('tab', { name: /^Bài tập/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(new RegExp(`${base}/thu-cong$`));

  // B3: tab "Bài học" → URL …/bai-hoc; reload → still "Bài học" (BUG-03).
  await page.getByRole('tab', { name: /^Bài học/ }).click();
  await expect(page).toHaveURL(new RegExp(`${base}/bai-hoc$`));
  await page.reload();
  await expect(page.getByRole('tab', { name: /^Bài học/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(new RegExp(`${base}/bai-hoc$`));
  expect(dialogs).toBe(0);
  await shot(page, 'TC-094', 1);
});
