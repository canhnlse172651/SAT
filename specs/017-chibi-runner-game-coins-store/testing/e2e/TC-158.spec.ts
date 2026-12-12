/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { api, closeOpened, hvOf, LOBBY, makeClass, MAP, newWorkspace, NOT_FOUND_TEXT, quietMap, recordJson, rid, S22, S23, S24, voc30, wallet } from './helpers';

test.afterAll(closeOpened);

const KEYS = ['balance', 'earnedToday', 'best', 'owned', 'transactions', 'runs'];
const PRICE: Record<string, number> = { 'hat:cap': 150, 'hat:beanie': 150, 'hat:bow': 150, 'hat:witch': 300 };

/** Every (key, value) of a forbidden key in a JSON value. */
function pairs(v: unknown, out: [string, unknown][] = []): [string, unknown][] {
  if (Array.isArray(v)) v.forEach((x) => pairs(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) (KEYS.includes(k) ? out.push([k, x]) : undefined, pairs(x, out));
  return out;
}
async function visit(page: Page, paths: string[]) {
  const seen = recordJson(page);
  for (const p of paths) {
    await page.goto(p);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(500);
  }
  return seen;
}

test('[017:NFR-8] TC-158 không HV hay GV nào nhận dữ liệu trò chơi của HV khác; GV mở S22 – S24, S26, S27 → A05', async ({ browser }) => {
  test.setTimeout(400_000);
  const leaks: string[] = [];
  const hvs: { page: Page; id: string; bal: number; best: number; item: string; cls: string }[] = [];
  const gvs: { page: Page; paths: string[] }[] = [];
  const items = Object.keys(PRICE);
  for (let w = 0; w < 2; w++) {
    const g = await newWorkspace(browser);
    await voc30(g.page);
    const a = await hvOf(browser, g.page);
    const b = await hvOf(browser, g.page);
    const cls = (await makeClass(g.page, [a.id, b.id])).id as string;
    for (const h of [a, b]) {
      const k = hvs.length;
      const bal = 4000 + 111 * (k + 1);
      const item = items[k]!;
      await wallet(h.page, { balance: bal + PRICE[item]!, earnedToday: 10 + k, best: 300 + 7 * k });
      await api(h.page, 'POST', '/api/store/purchases', { itemId: item, price: PRICE[item], requestId: rid() });
      hvs.push({ page: h.page, id: h.id, bal, best: 300 + 7 * k, item, cls });
    }
    gvs.push({ page: g.page, paths: ['/gv', `/gv/lop-hoc/${cls}`, '/gv/hoc-vien', `/gv/hoc-vien/${a.id}`, `/gv/hoc-vien/${b.id}`, '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang'] });
  }
  const endpoints = new Set<string>();
  for (const me of hvs) {
    await quietMap(me.page);
    const mate = hvs.find((x) => x !== me && x.cls === me.cls)!;
    const seen = await visit(me.page, ['/hv/xep-hang', '/hv/ho-so', `/hv/hoc-vien/${mate.id}`, MAP, LOBBY, S24, S23]);
    for (const [url, body] of seen) {
      endpoints.add(url.replace(/[0-9a-f]{24}/g, ':id'));
      for (const [k, v] of pairs(body)) {
        const other = hvs.some((o) => o !== me && ((k === 'balance' && v === o.bal) || (k === 'best' && v === o.best)));
        const foreignBalance = (k === 'balance' && typeof v === 'number' && v !== me.bal) || (k === 'best' && typeof v === 'number' && v !== me.best);
        if (other || foreignBalance) leaks.push(`HV ${me.id.slice(-4)} ${url} ${k}=${JSON.stringify(v)}`);
      }
    }
    const st = await api(me.page, 'GET', '/api/store');
    expect(st.items.filter((i: any) => i.owned).map((i: any) => i.id)).toEqual([me.item]);
  }
  let a05 = 0;
  for (const g of gvs) {
    const seen = await visit(g.page, g.paths);
    for (const [url, body] of seen) {
      endpoints.add(url.replace(/[0-9a-f]{24}/g, ':id'));
      for (const [k, v] of pairs(body)) leaks.push(`GV ${url} ${k}=${JSON.stringify(v)}`);
    }
    for (const p of [S22, S23, S24, MAP, LOBBY]) {
      await g.page.goto(p);
      if (await expect(g.page.getByText(NOT_FOUND_TEXT)).toBeVisible({ timeout: 10_000 }).then(() => true, () => false)) a05++;
      else leaks.push(`GV mở ${p}: không phải A05 (${g.page.url()})`);
    }
  }
  console.log('endpoints', [...endpoints].join(' '));
  console.log('A05', a05, 'leaks', JSON.stringify(leaks, null, 1));
  expect(leaks).toEqual([]);
  expect(a05).toBe(10);
});
