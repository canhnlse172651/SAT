import { expect, test, type Locator } from '@playwright/test';
import { card, evidence, freshStudents, gvPage, hvPage, newClass, panel, posButton, S07, scheduledExam, uid } from './helpers';

test('[006:AC-9.6] [006:AC-9.7] [006:AC-9.8] [006:AC-9.13] TC-117 exam mode: no HV navigation, the bars of each width stay on screen', async ({
  browser,
}) => {
  const { page } = await gvPage(browser);
  const [h1, h2] = await freshStudents(page, 2);
  const A = await newClass(page, [h1!, h2!]);
  const name = `TC-117 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const visibleLinks = (p: typeof page) =>
    p.evaluate(() => [...document.querySelectorAll('a')].filter((a) => (a as HTMLElement).offsetParent).map((a) => a.textContent));
  const inView = async (items: [string, Locator][]) => {
    for (const [what, loc] of items) await expect(loc, `${what} on screen`).toBeInViewport({ ratio: 1 });
  };

  // 1. 390 px: S07 → lobby (tab bar still there) → "Bắt đầu làm bài".
  const a = await hvPage(browser, h1!);
  const p = a.page;
  await p.goto(S07);
  await card(p, name).getByRole('button', { name: 'Vào thi' }).click();
  await expect(p.getByRole('button', { name: 'Bắt đầu làm bài' })).toBeVisible();
  await expect(p.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  await evidence(p, 'TC-117', 1);
  await p.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(p.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await expect(p.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
  await expect(p.getByRole('complementary')).toHaveCount(0);
  expect(await visibleLinks(p), 'links to other screens').toEqual([]);
  // 2. Scroll the question: both bars stay.
  await p.mouse.move(195, 400);
  await p.mouse.wheel(0, 2000);
  await p.waitForTimeout(300);
  const narrow: [string, Locator][] = [
    ['tên bài thi', p.getByRole('heading', { name, level: 1 })],
    ['đồng hồ', p.getByRole('timer', { name: 'Thời gian còn lại' })],
    ['Nộp bài', p.getByRole('button', { name: 'Nộp bài' })],
    ['Thoát', p.getByRole('button', { name: 'Thoát', exact: true })],
    ['Câu 1/3', posButton(p)],
    ['Câu trước', p.getByRole('button', { name: '‹ Câu trước' })],
    ['Câu sau', p.getByRole('button', { name: 'Câu sau ›' })],
  ];
  await inView(narrow);
  await expect(posButton(p)).toHaveText('Câu 1/3');
  // The save state sits in the bottom bar, before "Câu 1/3" (role status, empty until a save).
  const foot = p.locator('div', { has: posButton(p) }).filter({ has: p.getByRole('button', { name: 'Câu sau ›' }) }).last();
  await expect(foot.getByRole('status')).toHaveCount(1);
  const top = await p.getByRole('timer').boundingBox();
  const bottom = await posButton(p).boundingBox();
  expect(top!.y, 'top bar at the top').toBeLessThan(80);
  expect(bottom!.y + bottom!.height, 'bottom bar at the bottom').toBeGreaterThan(844 - 120);
  await evidence(p, 'TC-117', 2);

  // 3. 1280 px with another HV.
  const b = await hvPage(browser, h2!, { viewport: { width: 1280, height: 800 } });
  const w = b.page;
  await w.goto(S07);
  await card(w, name).getByRole('button', { name: 'Vào thi' }).click();
  await w.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(panel(w)).toBeVisible();
  await expect(w.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
  // The HV sidebar from 1024 px is the same "Thanh tab" navigation; the only navigation left is the question board.
  expect(await w.getByRole('navigation').evaluateAll((ns) => ns.map((n) => n.getAttribute('aria-label')))).toEqual(['Bảng số câu']);
  expect(await visibleLinks(w), 'links to other screens').toEqual([]);
  await w.mouse.move(800, 400);
  await w.mouse.wheel(0, 2000);
  await w.waitForTimeout(300);
  await inView([
    ['Thoát', w.getByRole('button', { name: 'Thoát', exact: true })],
    ['Làm bài thi', w.getByRole('heading', { name: 'Làm bài thi', level: 1 })],
    ['khung trái', panel(w)],
  ]);
  await expect(panel(w).getByRole('heading', { name: 'Bài thi', exact: true })).toBeVisible();
  await expect(panel(w).getByText(name)).toBeVisible();
  await expect(panel(w).getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await expect(panel(w).getByRole('navigation', { name: 'Bảng số câu' })).toBeVisible();
  await expect(w.getByRole('heading', { name: 'Câu 1/3', exact: true })).toBeVisible();
  // None of the 390 px bars: no exam-name heading bar, no "Câu 1/3" button.
  await expect(w.getByRole('heading', { name, level: 1 })).toHaveCount(0);
  await expect(posButton(w)).toHaveCount(0);
  await expect(w.getByRole('timer')).toHaveCount(1);
  await expect(w.getByRole('button', { name: 'Nộp bài' })).toHaveCount(1);
  await expect(w.getByRole('button', { name: 'Thoát', exact: true })).toHaveCount(1);
  await evidence(w, 'TC-117', 3);
});
