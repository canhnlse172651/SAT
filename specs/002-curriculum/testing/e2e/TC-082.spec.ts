import { test, expect } from '@playwright/test';
import { READY_STEP, addItem, addLesson, asGv, createCurriculum, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('[002:AC-7.6] [002:AC-20.1] [002:NFR-2] TC-082 hộp thoại soạn mục mở giữa màn hình khi thêm bước vào danh sách dài', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-082 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  for (let i = 1; i <= 12; i++) {
    await addItem(page, l.id, 'lesson', { title: `Bước ${i}`, content: READY_STEP, publish: true });
  }
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 12' })).toBeAttached();
  const scrollOf = () =>
    page.evaluate(() => ({
      window: window.scrollY,
      scrolled: [...document.querySelectorAll('*')].filter((e) => e.scrollTop > 0).length,
    }));
  expect(await scrollOf()).toEqual({ window: 0, scrolled: 0 });

  // Time from the click to the focus landing in the dialog's name field, measured in the page (NFR-2: ≤ 1 s).
  await page.evaluate(() => {
    const w = window as unknown as { __t: { click?: number; focus?: number } };
    w.__t = {};
    document.addEventListener(
      'click',
      (e) => {
        if ((e.target as Element).closest('button')?.textContent?.includes('Thêm bước học')) w.__t.click = performance.now();
      },
      true,
    );
    document.addEventListener(
      'focusin',
      (e) => {
        const t = e.target as HTMLElement;
        if (t.closest('[role=dialog]') && t.tagName === 'INPUT' && w.__t.focus === undefined) w.__t.focus = performance.now();
      },
      true,
    );
  });

  // B1
  await page.getByRole('button', { name: 'Thêm bước học' }).click();
  await expect(page.getByText('Đã thêm bước học mới (Nháp) · Đã lưu', { exact: true })).toBeVisible();
  const dialog = page.getByRole('dialog', { name: 'Bước học mới · Bước 13' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Tên bước học' })).toBeFocused();
  const t = await page.evaluate(() => (window as unknown as { __t: { click: number; focus: number } }).__t);
  expect(t.focus - t.click).toBeLessThanOrEqual(1000);
  // Centred in the window, not reached by scrolling.
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  expect(Math.abs(box!.x + box!.width / 2 - 640)).toBeLessThanOrEqual(20);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(800);
  expect(Math.abs(box!.y + box!.height / 2 - 400)).toBeLessThanOrEqual(40);

  // B2: the list behind has "Bước học 13" (Nháp) at the end; the page was not scrolled.
  const row = page.getByRole('group', { name: 'Bước học 13 (đang soạn trong hộp thoại)' });
  await expect(row).toBeAttached();
  await expect(row.getByText('Nháp', { exact: true })).toBeAttached();
  const order = await page
    .locator('main')
    .locator('[aria-label^="Bước học "]')
    .evaluateAll((els) => els.filter((e) => !e.closest('[role=dialog]')).map((e) => e.getAttribute('aria-label')));
  expect(order[order.length - 1]).toBe('Bước học 13 (đang soạn trong hộp thoại)');
  expect(await scrollOf()).toEqual({ window: 0, scrolled: 0 });
  await shot(page, 'TC-082', 1);
});
