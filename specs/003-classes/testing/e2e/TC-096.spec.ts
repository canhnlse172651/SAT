import { test, expect, type Page } from '@playwright/test';
import { addDays, createClass, newStudent, newWorkspaceGv, seedCurriculum, setDeadline, shot, signIn, vnDay } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

const rows = (page: Page) => page.getByRole('tabpanel').locator('ul > li');
const pager = (page: Page) => page.getByRole('navigation', { name: 'Phân trang' });
const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName ?? '');

/** Presses `key` until the focused element is named `name` (at most `max` presses). */
async function tabTo(page: Page, name: string, key = 'Tab', max = 40): Promise<void> {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(key);
    if ((await focused(page)) === name) return;
  }
  throw new Error(`"${name}" not reached with ${key}`);
}

test('[003:NFR-6] TC-096 phân trang tab Bài tập dùng được bằng bàn phím, tên nút và trang đang xem', async ({ page }) => {
  // Preconditions: Bài A as in TC-094 (12 sets, set 4 without deadline).
  const gv = await newWorkspaceGv();
  const cur = await seedCurriculum(gv, 'TC-096 GT', [{ name: 'Bài A', sets: 12 }]);
  const a = cur.lessons[0]!;
  const hv = await newStudent(gv, 'Khoa Bàn Phím', { activate: true });
  const cls = await createClass(gv, { name: 'TC-096 Lớp', curriculumId: cur.id, studentIds: [hv.id] });
  const due = addDays(vnDay(), 7);
  for (const [i, set] of a.sets.entries()) if (i !== 3) await setDeadline(gv, cls.id, set, due);

  await signIn(page, 'HV', hv.id);
  await page.goto(`/hv/lop/${cls.id}/bai/${a.id}?tab=bai-tap`);
  await expect(rows(page)).toHaveCount(10);
  await page.locator('body').focus();

  // 1. Tab to the pager, Enter on "Trang sau", then on "Trang 1".
  await tabTo(page, 'Trang sau');
  await page.keyboard.press('Enter');
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).nth(0).locator('.hv-row__no')).toHaveText('11');
  await expect(pager(page).getByRole('button', { name: 'Trang 2' })).toHaveAttribute('aria-current', 'page');

  await tabTo(page, 'Trang 1', 'Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(rows(page)).toHaveCount(10);
  await expect(rows(page).nth(0).locator('.hv-row__no')).toHaveText('1');

  // 2. Accessibility tree: names "Trang trước", "Trang sau", "Trang <k>"; the current page has aria-current="page".
  await expect(pager(page).getByRole('button')).toHaveCount(4);
  await expect(pager(page).getByRole('button', { name: 'Trang trước', exact: true })).toBeAttached();
  await expect(pager(page).getByRole('button', { name: 'Trang 1', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(pager(page).getByRole('button', { name: 'Trang 2', exact: true })).not.toHaveAttribute('aria-current', /.+/);
  await expect(pager(page).getByRole('button', { name: 'Trang sau', exact: true })).toBeAttached();
  await shot(page, 'TC-096', 1);
});
