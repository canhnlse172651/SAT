import { test, expect, type Locator, type Page } from '@playwright/test';
import {
  addDays,
  createClass,
  newStudent,
  newWorkspaceGv,
  seedCurriculum,
  setDeadline,
  shot,
  signIn,
  signInLike,
  vnDay,
} from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

/** Accessible name of the element holding keyboard focus. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    return a ? (a.getAttribute('aria-label') ?? a.textContent?.trim() ?? a.tagName) : null;
  });
const focusInPager = (page: Page) =>
  page.evaluate(() => !!document.activeElement?.closest('nav[aria-label="Phân trang"]'));

/** Keyboard only, from `start`: Tab to "Trang sau", Enter (last page); Shift+Tab to "Trang trước", Enter (page 1). */
async function pagerByKeyboard(page: Page, start: Locator, where: string) {
  const pager = page.getByRole('navigation', { name: 'Phân trang' });
  await start.focus();
  for (let i = 0; i < 80 && (await focused(page)) !== 'Trang sau'; i++) await page.keyboard.press('Tab');
  expect(await focused(page), `${where}: Tab reaches "Trang sau"`).toBe('Trang sau');
  await page.keyboard.press('Enter');
  // B1–B2: on page 2 (the last) "Trang sau" is disabled and focus is on "Trang 2" (aria-current="page"), inside the pager.
  await expect(pager.getByRole('button', { name: 'Trang sau' })).toBeDisabled();
  await expect(pager.getByRole('button', { name: 'Trang 2', exact: true })).toBeFocused();
  await expect(pager.getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
  expect(await focusInPager(page), `${where}: focus stays in the pager`).toBe(true);
  for (let i = 0; i < 10 && (await focused(page)) !== 'Trang trước'; i++) await page.keyboard.press('Shift+Tab');
  expect(await focused(page), `${where}: Shift+Tab reaches "Trang trước"`).toBe('Trang trước');
  await page.keyboard.press('Enter');
  // B3–B4: on page 1 "Trang trước" is disabled and focus is on "Trang 1".
  await expect(pager.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
  await expect(pager.getByRole('button', { name: 'Trang 1', exact: true })).toBeFocused();
  await expect(pager.getByRole('button', { name: 'Trang 1', exact: true })).toHaveAttribute('aria-current', 'page');
  expect(await focusInPager(page), `${where}: focus stays in the pager`).toBe(true);
}

test('[003:NFR-6] TC-098 phân trang bằng bàn phím: tiêu điểm ở lại trong điều khiển phân trang (S11, S05, S06, T21)', async ({
  page,
  browser,
}) => {
  test.setTimeout(120_000);
  // Preconditions: Bài A as in TC-094 (12 sets → 2 pages on S11, set 4 without deadline); 10 questions per set (2 pages on S05 / S06).
  const gv = await newWorkspaceGv();
  const cur = await seedCurriculum(gv, 'TC-098 GT', [{ name: 'Bài A', steps: 1, sets: 12, questions: 10 }]);
  const a = cur.lessons[0]!;
  const hv = await newStudent(gv, 'Vy Bàn Phím', { activate: true });
  const cls = await createClass(gv, { name: 'TC-098 Lớp', curriculumId: cur.id, studentIds: [hv.id] });
  const due = addDays(vnDay(), 7);
  for (const [i, set] of a.sets.entries()) if (i !== 3) await setDeadline(gv, cls.id, set, due);

  await signIn(page, 'HV', hv.id);
  await page.goto(`/hv/lop/${cls.id}`);
  await page.getByRole('link', { name: /^1 Bài A/ }).click();
  const tab = page.getByRole('tab', { name: /Bài tập/ });
  await tab.click();
  await expect(page.getByRole('navigation', { name: 'Phân trang' })).toBeVisible();

  // Steps 1–4 on S11 tab Bài tập.
  await pagerByKeyboard(page, tab, 'S11');
  await shot(page, 'TC-098', 1);

  // Same component on S05: set 1 (10 questions, 5 per page).
  await page.getByRole('link', { name: /Bài A · Bộ 1 / }).click();
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect(page.getByRole('navigation', { name: 'Phân trang' })).toBeVisible();
  await pagerByKeyboard(page, page.getByRole('button', { name: 'Câu 10 · chưa trả lời' }), 'S05');
  await shot(page, 'TC-098', 2);

  // S06: submit set 1 (one answer), then the review pages.
  await page.getByRole('region', { name: 'Câu 1' }).getByText('Xin chào').click();
  await page.getByRole('button', { name: 'Nộp bài' }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(page).toHaveURL(/\/ket-qua$/);
  await expect(page.getByRole('navigation', { name: 'Phân trang' })).toBeVisible();
  await pagerByKeyboard(page, page.getByRole('button', { name: 'Trang 1', exact: true }), 'S06');
  await shot(page, 'TC-098', 3);

  // T21 (GV, 1280 × 800): tab Bài tập of Bài A.
  const gvPage = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await signInLike(gvPage, gv);
  await gvPage.goto(`/gv/giao-trinh/${cur.id}/bai/${a.id}/xem-truoc`);
  const gvTab = gvPage.getByRole('tab', { name: /Bài tập/ });
  await gvTab.click();
  await expect(gvPage.getByRole('navigation', { name: 'Phân trang' })).toBeVisible();
  await pagerByKeyboard(gvPage, gvTab, 'T21');
  await shot(gvPage, 'TC-098', 4);
});
