import { type Locator, type Page, expect, test } from '@playwright/test';
import { closeOpened, evidence, gvPage, lessonPicker, myScore, openRankingTab, openS09, rankingSeg, summary, tc029Data } from './helpers';

test.afterEach(closeOpened);

const LONG = 'Lê Văn Dũng Nguyễn Thị Hồng Nhung Phạm';

async function noHorizontalScroll(page: Page) {
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(sw, 'page scroll width ≤ viewport').toBeLessThanOrEqual(cw);
}
async function atLeast44(targets: Locator, what: string) {
  const n = await targets.count();
  expect(n, what).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const b = await targets.nth(i).boundingBox();
    expect(b, what).not.toBeNull();
    expect.soft(Math.round(b!.width), `${what} #${i} width`).toBeGreaterThanOrEqual(44);
    expect.soft(Math.round(b!.height), `${what} #${i} height`).toBeGreaterThanOrEqual(44);
  }
}
/** S09's header card and content span the whole content area next to the HV sidebar (no fixed narrower width). */
async function fullWidth(page: Page, parts: string[]) {
  const area = await page.evaluate(() => {
    const main = document.querySelector('main')!;
    const cs = getComputedStyle(main);
    const r = main.getBoundingClientRect();
    const left = r.left + main.clientLeft + parseFloat(cs.paddingLeft);
    return { left, right: r.left + main.clientLeft + main.clientWidth - parseFloat(cs.paddingRight) };
  });
  for (const sel of parts) {
    const b = (await page.locator(sel).first().boundingBox())!;
    expect(Math.abs(b.x - area.left), `${sel} starts at the content area`).toBeLessThanOrEqual(1);
    expect(Math.abs(b.x + b.width - area.right), `${sel} ends at the content area`).toBeLessThanOrEqual(1);
  }
}

test('[008:NFR-5] TC-064 S09 at 360–430 px without horizontal scroll, ≥ 44 px targets; full width on desktop; the GV tab at 1024 px', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page: gv } = await gvPage(browser);
  const d = await tc029Data(browser, gv, { dungName: LONG });
  const hv = d.pages.Dũng;

  // 1. S09 at 360 px and 430 px.
  for (const [k, width] of [360, 430].entries()) {
    await hv.setViewportSize({ width, height: 800 });
    await openS09(hv);
    await noHorizontalScroll(hv);
    // The long name is cut with "…".
    const name = hv.locator('.rk-lrow', { hasText: 'Lê Văn Dũng' }).locator('.rk-lrow__name');
    const cut = await name.evaluate((el) => ({ overflow: getComputedStyle(el).textOverflow, truncated: el.scrollWidth > el.clientWidth }));
    expect(cut).toEqual({ overflow: 'ellipsis', truncated: true });
    await atLeast44(hv.locator('.rk-pod, .rk-lrow, .rk-pin'), 'board rows');
    await atLeast44(hv.getByRole('button', { name: 'Làm mới' }), '"Làm mới"');
    await atLeast44(hv.getByRole('radio'), 'segments');
    await atLeast44(hv.getByRole('button', { name: 'Cách tính điểm' }), '"Cách tính điểm"');
    await evidence(hv, 'TC-064', k * 2 + 1);
    await myScore(hv);
    await noHorizontalScroll(hv);
    await atLeast44(hv.locator('.rk-row'), '"Điểm của tôi" rows');
    await atLeast44(lessonPicker(hv), 'the "Bài" dropdown');
    await evidence(hv, 'TC-064', k * 2 + 2);
    await rankingSeg(hv);
  }

  // 2. S09 at 1280 px and 1920 px, both segments: header card and content fill the content area next to the sidebar.
  for (const [k, width] of [1280, 1920].entries()) {
    await hv.setViewportSize({ width, height: 900 });
    await openS09(hv);
    await noHorizontalScroll(hv);
    await fullWidth(hv, ['.rk-head', '.rk-body', '.rk-stage']);
    await evidence(hv, 'TC-064', 5 + k * 2);
    await myScore(hv);
    await noHorizontalScroll(hv);
    await fullWidth(hv, ['.rk-head', '.rk-body']);
    const s = (await summary(hv).boundingBox())!;
    const body = (await hv.locator('.rk-body').boundingBox())!;
    expect(Math.abs(s.x + s.width - (body.x + body.width))).toBeLessThanOrEqual(1);
    await evidence(hv, 'TC-064', 6 + k * 2);
    await rankingSeg(hv);
  }

  // 3. The T04 tab at 1024 px and 1280 px.
  for (const [k, width] of [1024, 1280].entries()) {
    await gv.setViewportSize({ width, height: 800 });
    await openRankingTab(gv, d.A.id);
    await noHorizontalScroll(gv);
    await evidence(gv, 'TC-064', 9 + k);
    await expect(gv.getByRole('button', { name: 'Làm mới' })).toBeInViewport();
    await expect(gv.getByRole('columnheader', { name: 'Cập nhật lần cuối' })).toBeInViewport({ ratio: 1 });
    await expect(gv.getByRole('button', { name: 'Chi tiết điểm của Nguyễn Văn An' })).toBeInViewport({ ratio: 1 });
  }
});
