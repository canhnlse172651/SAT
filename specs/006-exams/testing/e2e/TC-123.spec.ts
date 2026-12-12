import { expect, test } from '@playwright/test';
import { evidence, freshStudents, gvPage, hvPage, newClass, posButton, scheduledExam, startOnScreen, uid } from './helpers';

const CLOCK_LINE = 'Đồng hồ vẫn chạy khi bạn thoát. Bạn có thể quay lại làm tiếp trước khi hết giờ; khi hết giờ, bài được nộp tự động.';
const UNSAVED_LINE = 'Một số câu trả lời chưa được lưu. Rời trang có thể làm mất chúng.';

test('[006:AC-10.6] [006:AC-10.8] TC-123 "Thoát bài thi?": its lines, "Ở lại" / Esc keep the question, unsaved answers named', async ({
  browser,
}) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-123 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  await startOnScreen(p, name);
  // Precondition: on question 2, answers saved.
  await p.getByRole('radio', { name: 'A Xin chào' }).click();
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  await p.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '你好' }).click();
  await p.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'xin chào' }).click();
  await expect(p.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d$/)).toBeVisible({ timeout: 10_000 });
  const url = p.url();
  const dialog = p.getByRole('alertdialog', { name: 'Thoát bài thi?' });
  const exit = p.getByRole('button', { name: 'Thoát', exact: true });
  const stillHere = async () => {
    await expect(dialog).toHaveCount(0);
    expect(p.url()).toBe(url);
    await expect(posButton(p)).toHaveText('Câu 2/3');
    await expect(p.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '你好 · cặp 1' })).toBeVisible();
  };

  // 1. "Thoát".
  await exit.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(CLOCK_LINE);
  await expect(dialog).not.toContainText(UNSAVED_LINE);
  await expect(dialog.getByRole('button')).toHaveText(['Ở lại', 'Thoát']);
  await evidence(p, 'TC-123', 1);
  // 2. "Ở lại".
  await dialog.getByRole('button', { name: 'Ở lại' }).click();
  await stillHere();
  // 3. "Thoát", Esc.
  await exit.click();
  await expect(dialog).toBeVisible();
  await p.keyboard.press('Escape');
  await stillHere();
  // 4. Offline, answer question 2 (not saved), "Thoát".
  await hv.ctx.setOffline(true);
  await p.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '谢谢' }).click();
  await p.getByRole('group', { name: 'Cột B' }).getByRole('button', { name: 'cảm ơn' }).click();
  await expect(p.getByRole('status').filter({ hasText: /câu chưa lưu/ })).toBeVisible({ timeout: 10_000 });
  await exit.click();
  await expect(dialog).toContainText(CLOCK_LINE);
  await expect(dialog).toContainText(UNSAVED_LINE);
  await evidence(p, 'TC-123', 2);
  await dialog.getByRole('button', { name: 'Ở lại' }).click();
  await hv.ctx.setOffline(false);
});
