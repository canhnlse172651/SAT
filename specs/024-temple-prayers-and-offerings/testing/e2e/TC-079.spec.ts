import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-12.1] TC-079 "Kho tự học" → "Lời cầu nguyện": T29 in the GV shell, sidebar "Kho tự học" selected, intro line, "Tổng: 3 lời cầu nguyện", table', async ({ browser }) => {
  test.setTimeout(120_000);
  // Workspace có 3 lời cầu nguyện
  const g = await newWorkspace(browser);
  const hv = await hvOf(browser, g.page, 'Học viên Một');
  for (const t of ['Cầu cho cả nhà bình an', 'Mong thi HSK 3 đạt', 'Cầu cho bà khỏe'])
    expect((await prayApi(hv.page, t)).status).toBe(201);
  // 1. Cô Bình (GV) mở "Kho tự học" → "Lời cầu nguyện"
  await g.page.goto('/gv');
  await g.page.getByRole('link', { name: 'Kho tự học' }).first().click();
  await expect(g.page).toHaveURL(/\/gv\/kho-tu-hoc$/);
  await g.page.waitForTimeout(1500);
  await evidence(g.page, 'TC-079', 'T23');
  // T23 (module 016) must offer the Kho tự học navigation with "Lời cầu nguyện"
  const libNav = g.page.getByRole('navigation', { name: 'Kho tự học' }).getByRole('link', { name: 'Lời cầu nguyện' });
  const reachable = await libNav.isVisible();
  console.log('T23 heading:', await g.page.getByRole('heading', { level: 1 }).first().innerText(), '| "Lời cầu nguyện" in the Kho tự học navigation:', reachable);
  expect.soft(reachable, 'T23 shows the Kho tự học navigation with "Lời cầu nguyện" (blocked: T23 is a placeholder of module 016)').toBe(true);
  if (reachable) await libNav.click();
  else await g.page.goto('/gv/kho-tu-hoc/loi-cau-nguyen'); // the rest of the case through the direct link
  await expect(g.page).toHaveURL(/\/gv\/kho-tu-hoc\/loi-cau-nguyen$/);
  await expect(g.page.getByRole('heading', { level: 1, name: 'Lời cầu nguyện' })).toBeVisible();
  // the GV shell: its sidebar with "Kho tự học" selected
  const side = g.page.locator('aside, nav').filter({ has: g.page.getByRole('link', { name: 'Kho tự học' }) }).first();
  await expect(side.getByRole('link', { name: 'Kho tự học' })).toHaveAttribute('aria-current', 'page');
  await expect(g.page.getByText('Lời cầu nguyện học viên gửi ở Chùa trong mục Giải trí. Học viên được báo trước rằng giáo viên đọc được lời cầu nguyện.', { exact: true })).toBeVisible();
  await expect(g.page.getByText('Tổng: 3 lời cầu nguyện', { exact: true })).toBeVisible();
  await expect(g.page.getByRole('table')).toBeVisible();
  expect(await prayerRows(g.page)).toHaveLength(3);
  await evidence(g.page, 'TC-079', 1);
});
