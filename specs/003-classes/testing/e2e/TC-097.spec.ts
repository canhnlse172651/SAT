import { test, expect, type Page } from '@playwright/test';
import { addDays, apiAs, createClass, hvSubmit, newStudent, newWorkspaceGv, seedCurriculum, setDeadline, shot, signIn, vnDay } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

const rows = (page: Page) => page.getByRole('tabpanel').locator('ul > li');
const pager = (page: Page) => page.getByRole('navigation', { name: 'Phân trang' });

test('[003:AC-19.3] [003:AC-19.10] TC-097 S11: bộ đã hoàn thành giữ số thứ tự, không có dấu ✓ thay cho số', async ({ page }) => {
  // Preconditions: Bài A as in TC-094 (12 sets, set 4 without deadline = "Chưa mở"); hv1 has submitted sets 3 and 12.
  const gv = await newWorkspaceGv();
  const cur = await seedCurriculum(gv, 'TC-097 GT', [{ name: 'Bài A', steps: 1, sets: 12 }]);
  const a = cur.lessons[0]!;
  const hv = await newStudent(gv, 'Vy Số Thứ Tự', { activate: true });
  const cls = await createClass(gv, { name: 'TC-097 Lớp', curriculumId: cur.id, studentIds: [hv.id] });
  const due = addDays(vnDay(), 7);
  for (const [i, set] of a.sets.entries()) if (i !== 3) await setDeadline(gv, cls.id, set, due);
  const hvApi = await apiAs('HV', hv.id);
  expect((await hvSubmit(hvApi, cls.id, a.sets[2]!)).status).toBe(200);
  expect((await hvSubmit(hvApi, cls.id, a.sets[11]!)).status).toBe(200);

  await signIn(page, 'HV', hv.id);
  await page.goto(`/hv/lop/${cls.id}`);

  // 1. S11 tab Bài tập, page 1: set 3 shows "3" with "Đã hoàn thành · {điểm} / {điểm tối đa}", no check mark in place of the number.
  await page.getByRole('link', { name: /^1 Bài A/ }).click();
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  await expect(rows(page)).toHaveCount(10);
  const set3 = rows(page).nth(2);
  await expect(set3).toContainText('Bài A · Bộ 3');
  await expect(set3.locator('.hv-row__no')).toHaveText('3');
  await expect(set3.locator('.hv-row__no svg')).toHaveCount(0);
  await expect(set3).toContainText(/Đã hoàn thành · \d+ \/ \d+/);
  // Every set — "Đã hoàn thành" and "Chưa mở" included — carries its number, continuous over the list.
  for (let i = 0; i < 10; i++) {
    await expect(rows(page).nth(i).locator('.hv-row__no')).toHaveText(String(i + 1));
    await expect(rows(page).nth(i).locator('.hv-row__no svg')).toHaveCount(0);
  }
  await expect(rows(page).nth(3)).toContainText('Chưa mở');
  await shot(page, 'TC-097', 1);

  // 2. "Trang 2": set 12 shows "12" (submitted), set 11 shows "11".
  await pager(page).getByRole('button', { name: 'Trang 2', exact: true }).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).nth(0).locator('.hv-row__no')).toHaveText('11');
  const set12 = rows(page).nth(1);
  await expect(set12).toContainText('Bài A · Bộ 12');
  await expect(set12.locator('.hv-row__no')).toHaveText('12');
  await expect(set12.locator('.hv-row__no svg')).toHaveCount(0);
  await expect(set12).toContainText(/Đã hoàn thành · \d+ \/ \d+/);
  await shot(page, 'TC-097', 2);
});
