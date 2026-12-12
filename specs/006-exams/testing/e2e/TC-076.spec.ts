import { expect, test } from '@playwright/test';
import { evidence, freshStudents, gvPage, hvPage, newClass, posButton, scheduledExam, startOnScreen, uid } from './helpers';

// V26-4: in exam mode the way out is "Thoát" (no tab bar); its dialog names the unsaved answers (AC-10.5, AC-10.6).
test('[006:AC-10.5] TC-076 leaving with unsaved answers warns first', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-076 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  await startOnScreen(p, name);
  // Precondition: offline, one answer not saved.
  await hv.ctx.setOffline(true);
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await expect(p.getByRole('status').filter({ hasText: '1 câu chưa lưu' })).toBeVisible({ timeout: 10_000 });

  // 1. "Thoát".
  await p.getByRole('button', { name: 'Thoát', exact: true }).click();
  const dialog = p.getByRole('alertdialog', { name: 'Thoát bài thi?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Một số câu trả lời chưa được lưu. Rời trang có thể làm mất chúng.');
  await expect(dialog.getByRole('button', { name: 'Ở lại' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Thoát' })).toBeVisible();
  await evidence(p, 'TC-076');

  // 2. "Ở lại", then reload the tab → the browser's leave warning.
  await dialog.getByRole('button', { name: 'Ở lại' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(posButton(p)).toHaveText('Câu 1/3');
  let kind = '';
  p.once('dialog', (d) => {
    kind = d.type();
    void d.dismiss();
  });
  await p.reload({ timeout: 3000 }).catch(() => undefined);
  expect(kind).toBe('beforeunload');
  await hv.ctx.setOffline(false);
});
