import { test, expect, type Page } from '@playwright/test';
import {
  READY_SET,
  READY_STEP,
  addItem,
  addLesson,
  asGv,
  createCurriculum,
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

test('[002:AC-21.5] [002:AC-9.3] [002:AC-9.4] TC-092 Xuất bản… (3 Nháp) trên thanh công cụ của tab Nháp', async ({
  page,
}) => {
  await asGv(page);
  const { c, l } = await draftsLesson(page, 'TC-092');
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 3' })).toBeVisible();
  await page.getByRole('tab', { name: /^Nháp/ }).click();
  const panel = page.getByRole('tabpanel');

  const reasons: string[] = [];
  for (const name of ['Bước 3 · Chưa có tên', 'Bộ 2 · Luyện nghe']) {
    const text = await panel.getByRole('listitem', { name }).getByText(/^Chưa sẵn sàng: /).innerText();
    reasons.push(text.replace(/^Chưa sẵn sàng: /, ''));
  }

  // B1: dialog "Xuất bản “<tên Bài>”" — "Từ vựng" chosen, step 3 and "Luyện nghe" not selectable, with reasons.
  await panel.getByRole('button', { name: 'Xuất bản… (3 Nháp)' }).click();
  const dialog = page.getByRole('dialog', { name: `Xuất bản “${l.name}”` });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('checkbox')).toHaveCount(1);
  await expect(dialog.getByRole('checkbox', { name: 'Từ vựng' })).toBeChecked();
  await expect(dialog.getByRole('checkbox', { name: /Luyện nghe|chưa có tên/i })).toHaveCount(0);
  await expect(dialog.getByText('(chưa có tên)', { exact: true })).toBeVisible();
  await expect(dialog.getByText('Luyện nghe', { exact: true })).toBeVisible();
  // Each not-ready item carries its reason (the same first reason the "Nháp" rows show).
  for (const reason of reasons) await expect(dialog.getByText(reason, { exact: true })).toBeVisible();
  await shot(page, 'TC-092', 1);

  // B2: confirm → "Đã xuất bản bài"; the tab keeps step 3 and set 2 only.
  await dialog.getByRole('button', { name: 'Xuất bản bài' }).click();
  await expect(page.getByText('Đã xuất bản bài', { exact: true }).first()).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await expect(panel.getByRole('listitem')).toHaveCount(2);
  await expect(panel.getByRole('listitem').nth(0)).toHaveAccessibleName('Bước 3 · Chưa có tên');
  await expect(panel.getByRole('listitem').nth(1)).toHaveAccessibleName('Bộ 2 · Luyện nghe');
  await expect(panel.getByRole('listitem', { name: /Từ vựng/ })).toHaveCount(0);
  await shot(page, 'TC-092', 2);
});
