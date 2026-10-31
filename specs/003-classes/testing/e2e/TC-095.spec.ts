import { test, expect, type Page } from '@playwright/test';
import {
  addDays,
  apiAs,
  createClass,
  hvSubmit,
  newStudent,
  newWorkspaceGv,
  ok,
  seedCurriculum,
  setDeadline,
  shot,
  signIn,
  vnDay,
} from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

const pager = (page: Page) => page.getByRole('navigation', { name: 'Phân trang' });
async function expectSetsTabAt(page: Page, n: number) {
  await expect(page.getByRole('tab', { name: /Bài tập/ })).toHaveAttribute('aria-selected', 'true');
  await expect(pager(page).getByRole('button', { name: `Trang ${n}`, exact: true })).toHaveAttribute('aria-current', 'page');
}

test('[003:AC-19.11] TC-095 S11 mở ở trang 1, quay về từ S05 / S06 ở trang của bộ, giữ trang khi đổi tab', async ({ page }) => {
  // Preconditions: Bài A as in TC-094 (12 sets, set 4 without deadline); the HV has submitted set 12; set 11 has a deadline, not done.
  const gv = await newWorkspaceGv();
  const cur = await seedCurriculum(gv, 'TC-095 GT', [{ name: 'Bài A', steps: 1, sets: 12 }]);
  const a = cur.lessons[0]!;
  const hv = await newStudent(gv, 'Hà Quay Lại', { activate: true });
  const cls = await createClass(gv, { name: 'TC-095 Lớp', curriculumId: cur.id, studentIds: [hv.id] });
  const due = addDays(vnDay(), 7);
  for (const [i, set] of a.sets.entries()) if (i !== 3) await setDeadline(gv, cls.id, set, due);
  const hvApi = await apiAs('HV', hv.id);
  expect((await hvSubmit(hvApi, cls.id, a.sets[11]!)).status).toBe(200);

  await signIn(page, 'HV', hv.id);
  await page.goto(`/hv/lop/${cls.id}`);

  // 1. From S02 open S11 Bài A, switch to tab Bài tập → page 1.
  await page.getByRole('link', { name: /^1 Bài A/ }).click();
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  await expectSetsTabAt(page, 1);

  // 2. "Trang 2", open set 11 (S05), browser back → tab Bài tập, page 2.
  await pager(page).getByRole('button', { name: 'Trang 2', exact: true }).click();
  await page.getByRole('link', { name: /^11 Bài A · Bộ 11/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Bài A · Bộ 11' })).toBeVisible();
  await page.goBack();
  await expectSetsTabAt(page, 2);

  // 3. Open set 12 (S06), "Về trang bài" → tab Bài tập, page 2.
  await page.getByRole('link', { name: /Bài A · Bộ 12/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Bài A · Bộ 12' })).toBeVisible();
  await page.getByRole('link', { name: 'Về trang bài' }).click();
  await expectSetsTabAt(page, 2);

  // 4. Tab "Bài học" then "Bài tập" → still page 2.
  await page.getByRole('tab', { name: /Bài học/ }).click();
  await expect(page.getByRole('tab', { name: /Bài học/ })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  await expectSetsTabAt(page, 2);

  // 5. Open set 11; the GV archives set 11; the HV presses browser back → page 1 (the set is no longer shown).
  await page.getByRole('link', { name: /^11 Bài A · Bộ 11/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Bài A · Bộ 11' })).toBeVisible();
  const lesson = await ok(gv, 'GET', `/lessons/${a.id}`);
  const item = lesson.items.find((i: { id: string }) => i.id === a.sets[10]);
  await ok(gv, 'POST', `/lessons/${a.id}/items/${a.sets[10]}/archive`, { expectedVersion: item.version });
  await page.goBack();
  await expectSetsTabAt(page, 1);
  await expect(page.getByRole('tab', { name: /Bài tập/ })).toContainText('11');

  // 6. From S02 reopen S11 Bài A, tab Bài tập → page 1.
  await page.getByRole('link', { name: 'TC-095 Lớp' }).click();
  await page.getByRole('link', { name: /^1 Bài A/ }).click();
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  await expectSetsTabAt(page, 1);
  await shot(page, 'TC-095', 1);
});
