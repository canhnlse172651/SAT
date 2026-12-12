import { test, expect, type Page } from '@playwright/test';
import { READY_SET, READY_STEP, addItem, addLesson, asGv, createCurriculum, publishLesson, shot, uid } from './helpers';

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

interface Focus {
  role: string | null;
  name: string;
  li: string | null;
  dialog: string | null;
}
const focused = (page: Page): Promise<Focus> =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement & { labels?: NodeListOf<HTMLLabelElement> };
    const d = a.closest('[role=dialog]');
    const dName = d
      ? d.getAttribute('aria-label') ?? document.getElementById(d.getAttribute('aria-labelledby') ?? '')?.textContent ?? ''
      : null;
    return {
      role: a.getAttribute('role'),
      name: (a.getAttribute('aria-label') || a.labels?.[0]?.textContent || a.textContent || '').trim(),
      li: a.closest('li')?.getAttribute('aria-label') ?? null,
      dialog: dName,
    };
  });

test('[002:NFR-5] [002:AC-20.5] TC-093 tab Nháp và hộp thoại soạn mục chỉ bằng bàn phím', async ({ page }) => {
  await asGv(page);
  const { c, l } = await draftsLesson(page, 'TC-093');
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/bai-hoc`);
  await expect(page.getByRole('region', { name: 'Bước học 3' })).toBeVisible();

  // B1: Tab to the tab bar, arrows to "Nháp", Enter.
  let f = await focused(page);
  for (let i = 0; i < 80 && f.role !== 'tab'; i++) {
    await page.keyboard.press('Tab');
    f = await focused(page);
  }
  expect(f.role).toBe('tab');
  for (let i = 0; i < 3 && !f.name.startsWith('Nháp'); i++) {
    await page.keyboard.press('ArrowRight');
    f = await focused(page);
  }
  await page.keyboard.press('Enter');
  await expect(page.getByRole('tab', { name: /^Nháp/ })).toHaveAttribute('aria-selected', 'true');

  // B2: Tab to "Sửa" of the step-2 row, Enter → dialog "Sửa bước học · Bước 2", focus in the name field.
  for (let i = 0; i < 40 && !(f.name === 'Sửa' && (f.li ?? '').startsWith('Bước 2 ·')); i++) {
    await page.keyboard.press('Tab');
    f = await focused(page);
  }
  expect(f.li).toBe('Bước 2 · Từ vựng');
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Sửa bước học · Bước 2' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Tên bước học' })).toBeFocused();

  // B3: focus only cycles inside the dialog.
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    f = await focused(page);
    expect(f.dialog, `Tab ${i + 1} → ${f.name}`).toBe('Sửa bước học · Bước 2');
    seen.add(f.name);
  }
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Shift+Tab');
    f = await focused(page);
    expect(f.dialog, `Shift+Tab ${i + 1} → ${f.name}`).toBe('Sửa bước học · Bước 2');
  }
  expect(seen.has('Đóng') && seen.has('Tên bước học')).toBe(true); // went all the way round

  // B4: Esc → closed, focus on the row's "Sửa".
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole('tabpanel').getByRole('listitem', { name: 'Bước 2 · Từ vựng' }).getByRole('button', { name: 'Sửa' }),
  ).toBeFocused();

  // B5: back to the tab bar, "Bài học", Enter; Tab to "Thêm bước học", Enter → "Bước học mới · Bước 4"; Esc.
  f = await focused(page);
  for (let i = 0; i < 20 && f.role !== 'tab'; i++) {
    await page.keyboard.press('Shift+Tab');
    f = await focused(page);
  }
  expect(f.role).toBe('tab');
  for (let i = 0; i < 3 && !f.name.startsWith('Bài học'); i++) {
    await page.keyboard.press('ArrowLeft');
    f = await focused(page);
  }
  await page.keyboard.press('Enter');
  await expect(page.getByRole('tab', { name: /^Bài học/ })).toHaveAttribute('aria-selected', 'true');
  for (let i = 0; i < 30 && f.name !== 'Thêm bước học'; i++) {
    await page.keyboard.press('Tab');
    f = await focused(page);
  }
  expect(f.name).toBe('Thêm bước học');
  await page.keyboard.press('Enter');
  const added = page.getByRole('dialog', { name: 'Bước học mới · Bước 4' });
  await expect(added).toBeVisible();
  await expect(added.getByRole('textbox', { name: 'Tên bước học' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(added).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thêm bước học' })).toBeFocused();
  await shot(page, 'TC-093', 1);
});
