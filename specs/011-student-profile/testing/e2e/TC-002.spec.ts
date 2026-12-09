import { expect, test } from '@playwright/test';
import { S10, closeAll, curriculum, evidence, hvPage, newClass, newGv, student, watch } from './part-a';

test.afterEach(closeAll);

test('[011:AC-15.2] [011:AC-15.4] [011:NFR-6] TC-002 S10 at 390 px: one column in order, no horizontal scroll at 360/390/430, 44 px targets', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const cur1 = await curriculum(gv.page, [1], { hsk: 1 });
  const cur2 = await curriculum(gv.page, [1], { hsk: 2 });
  await newClass(gv.page, cur1.id, [hv1.id], 'TC-002 HSK1-K12', -1);
  await newClass(gv.page, cur2.id, [hv1.id], 'TC-002 HSK2-K01', -3);
  await newClass(gv.page, cur2.id, [hv1.id], 'TC-002 HSK2-K03', 5);

  const { page } = await hvPage(browser, hv1.id);
  const errors = watch(page);
  // 1. open S10; 2. scroll the whole page
  await page.goto(S10);
  const s10 = page.locator('[data-screen="S10"]');
  await expect(s10.getByRole('heading', { level: 1, name: 'Học viên Một' })).toBeVisible();
  const order = [
    s10.locator('.pf-head'),
    s10.getByRole('complementary', { name: 'Nhân vật của tôi' }),
    s10.getByRole('region', { name: 'Thông tin cá nhân' }),
    s10.getByRole('region', { name: 'Lớp đang học' }),
    s10.getByRole('region', { name: 'Bảo mật' }),
  ];
  const ys: number[] = [];
  const xs: number[] = [];
  const root = (await s10.boundingBox())!;
  for (const l of order) {
    await expect(l).toBeAttached();
    // positions relative to S10 itself (the shell scrolls an inner box, not the window)
    const r = (await l.boundingBox())!;
    ys.push(r.y - root.y);
    xs.push(r.x - root.x);
  }
  for (let k = 1; k < ys.length; k++) expect(ys[k]!, `block ${k} below block ${k - 1}`).toBeGreaterThan(ys[k - 1]!);
  for (const x of xs) expect(Math.abs(x - xs[0]!), 'one column').toBeLessThanOrEqual(2);
  await expect(s10.getByRole('button', { name: 'Đổi ảnh bìa', exact: true })).toBeVisible();
  await expect(s10.getByRole('button', { name: 'Đổi ảnh đại diện', exact: true })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await evidence(page, 'TC-002', 1);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await evidence(page, 'TC-002', 2);

  // no horizontal scroll at 360, 390, 430
  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(400);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, `no horizontal scroll at ${width} px`).toBeLessThanOrEqual(0);
  }
  // touch targets ≥ 44 × 44 (buttons and links of S10's content)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  const small = await s10.evaluate((root) =>
    [...root.querySelectorAll('button, a[href], [role="button"], input:not([type="hidden"]), [role="radio"]')]
      .filter((e) => (e as HTMLElement).offsetParent !== null && !(e as HTMLInputElement).hidden)
      .map((e) => {
        const r = e.getBoundingClientRect();
        return { name: (e.getAttribute('aria-label') ?? (e as HTMLElement).innerText).replace(/\s+/g, ' ').trim().slice(0, 50), w: Math.round(r.width), h: Math.round(r.height) };
      })
      .filter((t) => t.w < 44 || t.h < 44),
  );
  expect(small, 'every touch target of S10 is ≥ 44 × 44 px').toEqual([]);
  expect(errors, 'no console / server errors').toEqual([]);
});
