import { test, expect } from '@playwright/test';
import { addItem, addLesson, asGv, createCurriculum, lessonRow, publishLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-16.7] TC-080 T21 Bài học: thanh bên Mục lục ở Web, nút + bảng trượt Mục lục trong khung Mobile', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-080 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  const ids: string[] = [];
  for (let i = 1; i <= 10; i++)
    ids.push(
      await addItem(page, l.id, 'lesson', {
        title: `Bước ${i}`,
        content: { blocks: [{ type: 'text', text: `Nội dung bước ${i} — 你好 nǐ hǎo` }] },
      }),
    );
  await publishLesson(page, l.id, ids);

  await page.goto(`/gv/giao-trinh/${c.id}`);
  await lessonRow(page, 'Bài 1').getByRole('button', { name: 'Xem như học viên: Bài 1' }).click();
  const mode = page.getByRole('radiogroup', { name: 'Chế độ hiển thị' });
  await expect(mode.getByRole('radio', { name: 'Web' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('tab', { name: /Bài học/ })).toHaveAttribute('aria-selected', 'true');

  // (1) "Web": the S03 TOC sidebar on the left, no "Mục lục" button.
  const article = page.getByRole('article');
  const sidebar = article.getByRole('complementary').getByRole('navigation', { name: 'Mục lục' });
  await expect(sidebar).toBeVisible();
  await expect(sidebar.getByRole('button')).toHaveCount(10);
  const tb = (await sidebar.boundingBox())!;
  const cb = (await article.getByRole('region').first().boundingBox())!;
  expect(tb.x + tb.width).toBeLessThanOrEqual(cb.x);
  await expect(page.getByRole('button', { name: 'Mục lục', exact: true })).toHaveCount(0);
  await shot(page, 'TC-080', 1);

  // (2) "Mobile": no sidebar, a "Mục lục" button in the 375 px frame; the sheet opens inside the frame.
  await mode.getByRole('radio', { name: 'Mobile' }).click();
  const screen = page.locator('.pv-frame__screen');
  expect(await screen.evaluate((el) => getComputedStyle(el).width)).toBe('375px');
  await expect(article.getByRole('complementary')).toHaveCount(0);
  const btn = page.getByRole('button', { name: 'Mục lục', exact: true });
  await expect(btn).toBeVisible();
  const sb = (await screen.boundingBox())!;
  const bb = (await btn.boundingBox())!;
  expect(bb.x).toBeGreaterThanOrEqual(sb.x);
  expect(bb.x + bb.width).toBeLessThanOrEqual(sb.x + sb.width + 1);
  await btn.click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('heading', { name: 'Mục lục' })).toBeVisible();
  await expect(sheet.getByRole('button').first()).toHaveAccessibleName('Đóng');
  await expect(sheet.getByRole('navigation', { name: 'Mục lục' }).getByRole('button')).toHaveCount(10);
  // Opening the sheet may scroll the page: compare against the frame's box measured at the same moment.
  const inside = async () => {
    const [d, f] = [(await sheet.boundingBox())!, (await screen.boundingBox())!];
    return (
      d.x >= f.x - 1 && d.x + d.width <= f.x + f.width + 1 && d.y >= f.y - 1 && d.y + d.height <= f.y + f.height + 1
    );
  };
  await expect.poll(inside).toBe(true);
  await shot(page, 'TC-080', 2);
  await sheet.getByRole('button', { name: 'Đóng' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
