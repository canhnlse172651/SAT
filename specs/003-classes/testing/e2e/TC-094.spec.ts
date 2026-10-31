import { test, expect, type Page } from '@playwright/test';
import { addDays, createClass, newStudent, newWorkspaceGv, seedCurriculum, setDeadline, shot, signIn, vnDay } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

const rows = (page: Page) => page.getByRole('tabpanel').locator('ul > li');
const pager = (page: Page) => page.getByRole('navigation', { name: 'Phân trang' });

test('[003:AC-19.10] [003:AC-19.9] TC-094 S11 tab Bài tập: 10 bộ mỗi trang, số thứ tự liên tục, không phân trang khi đúng 10 bộ', async ({
  page,
}) => {
  // Preconditions: Bài A with 12 sets (set 4 without deadline = "Chưa mở", the others with one); Bài B with exactly 10 sets.
  const gv = await newWorkspaceGv();
  const cur = await seedCurriculum(gv, 'TC-094 GT', [
    { name: 'Bài A', sets: 12 },
    { name: 'Bài B', sets: 10 },
  ]);
  const [a, b] = cur.lessons as [(typeof cur.lessons)[0], (typeof cur.lessons)[0]];
  const hv = await newStudent(gv, 'Vy Phân Trang', { activate: true });
  const cls = await createClass(gv, { name: 'TC-094 Lớp', curriculumId: cur.id, studentIds: [hv.id] });
  const due = addDays(vnDay(), 7);
  for (const [i, set] of a.sets.entries()) if (i !== 3) await setDeadline(gv, cls.id, set, due);
  for (const set of b.sets) await setDeadline(gv, cls.id, set, due);

  await signIn(page, 'HV', hv.id);
  await page.goto(`/hv/lop/${cls.id}`);

  // 1. S11 Bài A, tab Bài tập: sets 1–10 numbered 1–10, set 4 "Chưa mở" in its place; pager right under the list.
  await page.getByRole('link', { name: /^1 Bài A/ }).click();
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  await expect(rows(page)).toHaveCount(10);
  for (let i = 0; i < 10; i++) {
    await expect(rows(page).nth(i)).toContainText(`Bài A · Bộ ${i + 1}`);
    await expect(rows(page).nth(i).locator('.hv-row__no')).toHaveText(String(i + 1));
  }
  const unopened = rows(page).nth(3).getByRole('group', { name: 'Bài A · Bộ 4 — Chưa mở' });
  await expect(unopened).toHaveAttribute('aria-disabled', 'true');
  await expect(unopened).toContainText('Chưa mở');
  await expect(unopened).toContainText('Giáo viên chưa đặt hạn nộp');
  await expect(pager(page)).toBeVisible();
  expect(
    await page
      .getByRole('tabpanel')
      .locator('ul')
      .evaluate((ul) => ul.nextElementSibling?.getAttribute('aria-label')),
  ).toBe('Phân trang');
  await expect(pager(page).getByRole('button', { name: 'Trang trước' })).toBeDisabled();
  await expect(pager(page).getByRole('button', { name: 'Trang 1' })).toHaveAttribute('aria-current', 'page');
  await expect(pager(page).getByRole('button', { name: 'Trang 2' })).toBeVisible();
  await expect(pager(page).getByRole('button', { name: 'Trang 2' })).not.toHaveAttribute('aria-current', /.+/);
  await expect(pager(page).getByRole('button', { name: 'Trang sau' })).toBeEnabled();
  await shot(page, 'TC-094', 1);

  // 2. "Trang sau": sets 11, 12 numbered 11, 12; "Trang sau" disabled.
  await pager(page).getByRole('button', { name: 'Trang sau' }).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).nth(0)).toContainText('Bài A · Bộ 11');
  await expect(rows(page).nth(0).locator('.hv-row__no')).toHaveText('11');
  await expect(rows(page).nth(1)).toContainText('Bài A · Bộ 12');
  await expect(rows(page).nth(1).locator('.hv-row__no')).toHaveText('12');
  await expect(pager(page).getByRole('button', { name: 'Trang sau' })).toBeDisabled();
  await expect(pager(page).getByRole('button', { name: 'Trang 2' })).toHaveAttribute('aria-current', 'page');
  await shot(page, 'TC-094', 2);

  // 3. S11 Bài B, tab Bài tập: all 10 sets, no pager.
  await page.getByRole('link', { name: 'TC-094 Lớp' }).click();
  await page.getByRole('link', { name: /^2 Bài B/ }).click();
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  await expect(rows(page)).toHaveCount(10);
  for (let i = 0; i < 10; i++) await expect(rows(page).nth(i).locator('.hv-row__no')).toHaveText(String(i + 1));
  await expect(pager(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Trang / })).toHaveCount(0);
  await shot(page, 'TC-094', 3);
});
