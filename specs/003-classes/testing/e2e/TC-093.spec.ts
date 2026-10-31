import { test, expect } from '@playwright/test';
import { createClass, newStudent, newWorkspaceGv, ok, shot, signIn } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

/** A step longer than one 390 × 844 screen: five long text blocks. */
const LONG_STEP = {
  blocks: [1, 2, 3, 4, 5].map((k) => ({
    type: 'text',
    text: `Đoạn ${k}: 你好 nǐ hǎo — Xin chào. ` + 'Học viên đọc kỹ đoạn văn này để ôn lại từ vựng và ngữ pháp của bài. '.repeat(8),
  })),
};

test('[003:AC-19.5] TC-093 chạm bước 4 ở S11 mở trang bài học S03 tại bước 4, mục lục làm nổi bật mục 4', async ({ page }) => {
  // Preconditions: Bài 1 with 6 published steps, each longer than one screen; an HV of a class using it.
  const gv = await newWorkspaceGv();
  const c = await ok(gv, 'POST', '/curricula', { name: 'TC-093 GT', hsk: 1 });
  const lesson = await ok(gv, 'POST', `/curricula/${c.id}/lessons`, { name: 'Bài 1' });
  for (let i = 1; i <= 6; i++) {
    const { itemId, lesson: l } = await ok(gv, 'POST', `/lessons/${lesson.id}/items`, { section: 'lesson' });
    const item = l.items.find((x: { id: string }) => x.id === itemId);
    await ok(gv, 'POST', `/lessons/${lesson.id}/items/${itemId}/publish`, {
      expectedVersion: item.version,
      title: `Bài 1 · Bước ${i}`,
      content: LONG_STEP,
    });
  }
  const fresh = await ok(gv, 'GET', `/lessons/${lesson.id}`);
  await ok(gv, 'POST', `/lessons/${lesson.id}/publish`, { expectedVersion: fresh.version, itemIds: [] });
  const hv = await newStudent(gv, 'Tâm Mục Lục', { activate: true });
  const cls = await createClass(gv, { name: 'TC-093 Lớp', curriculumId: c.id, studentIds: [hv.id] });

  await signIn(page, 'HV', hv.id);
  await page.goto(`/hv/lop/${cls.id}`);
  await page.getByRole('link', { name: /^1 Bài 1/ }).click();
  await expect(page.getByRole('tab', { name: /Bài học/ })).toHaveAttribute('aria-selected', 'true');

  // 1. Tap step 4 in tab Bài học.
  await page.getByRole('link', { name: '4 Bài 1 · Bước 4' }).click();

  // S03 = the lesson page of Bài 1: all 6 steps and a "Mục lục" button.
  await expect(page).toHaveURL(/\/hv\/lop\/[0-9a-f]{24}\/buoc\/[0-9a-f]{24}$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Bài 1' })).toBeVisible();
  for (let i = 1; i <= 6; i++) await expect(page.getByRole('heading', { level: 2, name: `Bài 1 · Bước ${i}` })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Mục lục' })).toBeVisible();

  // Step 4's name is at the top of the content area as soon as the page opens.
  const banner = await page.getByRole('banner').boundingBox();
  const top = banner!.y + banner!.height;
  const step4 = page.getByRole('heading', { level: 2, name: 'Bài 1 · Bước 4' });
  await expect
    .poll(async () => (await step4.boundingBox())?.y ?? -1, { timeout: 3_000 })
    .toBeGreaterThanOrEqual(top - 1);
  const y = (await step4.boundingBox())!.y;
  expect(y).toBeLessThanOrEqual(top + 48);
  // Nothing of step 3's name is on screen above it.
  const step3 = (await page.getByRole('heading', { level: 2, name: 'Bài 1 · Bước 3' }).boundingBox())!;
  expect(step3.y + step3.height).toBeLessThan(top);

  // In "Mục lục", item 4 is highlighted.
  await page.getByRole('button', { name: 'Mục lục' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button').first()).toHaveAccessibleName('Đóng');
  const toc = dialog.getByRole('navigation', { name: 'Mục lục' });
  for (let i = 1; i <= 6; i++) {
    const entry = toc.getByRole('button', { name: `${i}. Bài 1 · Bước ${i}`, exact: true });
    if (i === 4) await expect(entry).toHaveAttribute('aria-current', 'location');
    else await expect(entry).not.toHaveAttribute('aria-current', /.+/);
  }
  await shot(page, 'TC-093', 1);
});
