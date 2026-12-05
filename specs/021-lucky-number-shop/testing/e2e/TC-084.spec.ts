/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, NOT_FOUND_TEXT, S28, api, buyApi, closeOpened, dismissMapBoxes, drawNow, gvPage, hvOf, newHv, newWorkspace, preset, state, wallet } from './helpers';

test.afterEach(closeOpened);

/** Opens each path and keeps every JSON body the device received. */
async function record(page: Page, paths: string[]) {
  const bodies: { url: string; text: string }[] = [];
  const on = async (r: any) => {
    if (!r.url().includes('/api/') || !(r.headers()['content-type'] ?? '').includes('json')) return;
    bodies.push({ url: r.url().replace(/^https?:\/\/[^/]+/, ''), text: await r.text().catch(() => '') });
  };
  page.on('response', on);
  for (const p of paths) {
    await page.goto(p);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await dismissMapBoxes(page).catch(() => undefined);
    await page.waitForTimeout(500);
  }
  page.off('response', on);
  return bodies;
}

test('[021:NFR-10] TC-084 no ticket / purchase / result / xu of another HV, no winners of another workspace reach any device; GV on S28 → A05', async ({ browser }) => {
  test.setTimeout(420_000);
  // two HVs with tickets and results in workspace A, two in workspace B
  const a1 = await newHv(browser);
  const a2 = await newHv(browser);
  const b = await newWorkspace(browser);
  const b1 = await hvOf(browser, b.page);
  const b2 = await hvOf(browser, b.page);
  for (const h of [a1, a2, b1, b2]) await wallet(h.page, 1000);
  await buyApi(a1.page, [11, 12]);
  await buyApi(a2.page, [21, 22]);
  await buyApi(b1.page, [31, 32]);
  await buyApi(b2.page, [41, 42]);
  await preset(a1.page, winnersWith(11, 21));
  await preset(b1.page, [31, 41, 51, 52, 53, 54, 55, 56, 57, 58]);
  const day = (await state(a1.page)).open.day as string;
  await drawNow(a1.page, day);
  await buyApi(a2.page, [77, 78]); // open tickets too
  await buyApi(b2.page, [87, 88]);
  const winA = JSON.stringify((await state(a1.page)).latest.winners);
  const winB = JSON.stringify((await state(b1.page)).latest.winners);
  expect(winA).not.toBe(winB);
  // 1. a1 browses S09, S10, S12, S24 – S28; the GV of A browses T01, T04, T11, T15, T23 – T28
  const hvBodies = await record(a1.page, ['/hv/xep-hang', '/hv/ho-so', `/hv/hoc-vien/${a2.id}`, '/tu-hoc/cua-hang', '/giai-tri/chay-cung-chibi', '/tu-hoc/tro-choi/ai-la-trieu-phu', '/giai-tri', S28]);
  const gv = await gvPage(browser, { viewport: DESKTOP });
  const classes = await api(gv.page, 'GET', '/api/classes');
  const classId = (classes.items ?? classes)[0]?.id;
  const gvBodies = await record(gv.page, ['/gv', classId ? `/gv/lop-hoc/${classId}` : '/gv', '/gv/hoc-vien', `/gv/hoc-vien/${a1.id}`, '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang']);
  const leaks: string[] = [];
  for (const x of hvBodies) {
    if (x.text.includes(winB)) leaks.push(`HV got B winners: ${x.url}`);
    if (/\/api\/lucky/.test(x.url) && /\b(2[12]|7[78])\b/.test(JSON.stringify(JSON.parse(x.text).open?.tickets ?? []))) leaks.push(`HV got a2 tickets: ${x.url}`);
    if (!/\/api\/lucky|\/api\/game/.test(x.url) && /"(tickets|wins|winners|luckyBuy|luckyWin)"/.test(x.text)) leaks.push(`lucky data in ${x.url}`);
    if (x.text.includes(a2.id) && /"(balance|tickets|wins|payout)"/.test(x.text)) leaks.push(`a2 xu / tickets in ${x.url}`);
  }
  for (const x of gvBodies) {
    if (/"(tickets|wins|winners|payout|luckyBuy|luckyWin)"/.test(x.text) || x.text.includes(winA)) leaks.push(`GV got lucky data: ${x.url}`);
    if (/"balance"/.test(x.text)) leaks.push(`GV got a balance: ${x.url}`);
  }
  console.log('HV responses', hvBodies.length, 'GV responses', gvBodies.length, 'leaks', leaks.join(' | '));
  expect(leaks).toEqual([]);
  // GV on S28 → A05
  await gv.page.goto(S28);
  await expect(gv.page.getByText(NOT_FOUND_TEXT)).toBeVisible({ timeout: 15_000 });
});

function winnersWith(...must: number[]) {
  const out = [...must];
  for (let n = 100; out.length < 10; n--) if (!out.includes(n)) out.push(n);
  return out;
}
