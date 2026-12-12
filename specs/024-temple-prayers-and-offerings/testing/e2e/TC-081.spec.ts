import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, myPrayers, newWorkspace, prayApi } from './helpers';

test.afterEach(closeOpened);

const MARKUP = '<b>đậm</b> <script>alert(1)</script> https://example.com';
// 500 characters with line breaks
const LONG = (() => {
  const line = 'Con xin cầu cho gia đình được bình an, cho bạn bè học giỏi và cho thầy cô luôn mạnh khỏe.';
  let s = '';
  for (let i = 0; s.length < 500; i++) s += (i ? '\n' : '') + line;
  return `${s.slice(0, 499)}.`;
})();

test('[024:AC-12.3] [024:NFR-6] TC-081 T29 shows a prayer as plain text: no bold, no script run, no link; a 500-character prayer wraps, uncut, no horizontal scroll at 1280 px', async ({ browser }) => {
  test.setTimeout(120_000);
  const g = await newWorkspace(browser);
  const hv = await hvOf(browser, g.page, 'Học viên Một');
  expect(LONG.length).toBe(500);
  expect((await prayApi(hv.page, MARKUP)).status).toBe(201);
  expect((await prayApi(hv.page, LONG)).status).toBe(201);
  // as recorded (the HV's own list)
  expect((await myPrayers(hv.page)).map((p) => p.text).sort()).toEqual([MARKUP, LONG].sort());
  let dialogs = 0;
  g.page.on('dialog', async (d) => {
    dialogs++;
    await d.dismiss();
  });
  // 1. Mở T29
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 2 lời cầu nguyện', { exact: true })).toBeVisible();
  await g.page.waitForTimeout(1000);
  const cells = await g.page.locator('.prayers-table tbody .prayers-text').evaluateAll((els) =>
    els.map((e) => ({
      text: e.textContent,
      inner: (e as HTMLElement).innerText,
      tags: [...e.querySelectorAll('*')].map((x) => x.tagName),
      ws: getComputedStyle(e).whiteSpace,
      overflow: e.scrollWidth > e.clientWidth + 1,
      height: e.getBoundingClientRect().height,
    })),
  );
  const markup = cells.find((c) => c.text === MARKUP);
  const long = cells.find((c) => c.text === LONG);
  console.log(JSON.stringify(cells.map((c) => ({ ...c, text: c.text?.slice(0, 40), inner: undefined }))));
  expect(markup, 'the markup prayer, character for character').toBeTruthy();
  expect(markup!.tags, 'no element inside (no <b>, <script>, <a>)').toEqual([]);
  await expect(g.page.locator('.prayers-table a, .prayers-table b, .prayers-table script')).toHaveCount(0);
  expect(dialogs, 'alert(1) never ran').toBe(0);
  expect(long, 'the 500-character prayer, uncut').toBeTruthy();
  expect(long!.inner.split('\n').length, 'line breaks kept').toBeGreaterThanOrEqual(6);
  expect(long!.overflow, 'wraps inside its cell').toBe(false);
  expect(long!.height, 'several lines').toBeGreaterThan(100);
  const page = await g.page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(page.sw, 'no horizontal scroll at 1280 px').toBeLessThanOrEqual(page.cw);
  await evidence(g.page, 'TC-081', 1);
});
