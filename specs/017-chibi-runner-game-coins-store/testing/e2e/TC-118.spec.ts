/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { api, apiQuick3d, closeOpened, evidence, gv, hvOf, jsonKeys, makeClass, recordJson, rid, wallet } from './helpers';

test.afterAll(closeOpened);

const FORBIDDEN = ['balance', 'earnedToday', 'best', 'owned', 'transactions'];

async function visit(page: Page, paths: string[]) {
  const seen = recordJson(page);
  for (const p of paths) {
    await page.goto(p);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);
  }
  return seen;
}

test('[017:AC-13.2] TC-118 GV và bạn cùng lớp không thấy xu, lượt chơi, kỷ lục, giao dịch, trang bị của HV', async ({ browser }) => {
  test.setTimeout(240_000);
  const g = await gv(browser);
  const h1 = await hvOf(browser, g.page);
  const h2 = await hvOf(browser, g.page);
  const cls = await makeClass(g.page, [h1.id, h2.id]);
  const gvPaths = ['/gv', `/gv/lop-hoc/${cls.id}`, `/gv/lop-hoc/${cls.id}?tab=xep-hang`, '/gv/hoc-vien', `/gv/hoc-vien/${h1.id}`,
    '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang'];
  const hvPaths = ['/hv/xep-hang', `/hv/hoc-vien/${h1.id}`];
  const before = { gv: await visit(g.page, gvPaths), hv: await visit(h2.page, hvPaths) };
  // hv1 chơi 5 lượt và mua 2 món
  await wallet(h1.page, { balance: 1000 });
  for (let k = 0; k < 5; k++) await apiQuick3d(h1.page); // V26-96: lượt 3D (không còn lượt đơn giản)
  await api(h1.page, 'POST', '/api/store/purchases', { itemId: 'hat:cap', price: 150, requestId: rid() });
  await api(h1.page, 'POST', '/api/store/purchases', { itemId: 'shoes:leather', price: 200, requestId: rid() });
  // T04 tab Xếp hạng (bằng tab thật)
  await g.page.goto(`/gv/lop-hoc/${cls.id}`);
  const tab = g.page.getByRole('tab', { name: 'Xếp hạng' });
  if (await tab.count()) await tab.click();
  await evidence(g.page, 'TC-118', 1);
  const after = { gv: await visit(g.page, gvPaths), hv: await visit(h2.page, hvPaths) };
  await evidence(h2.page, 'TC-118', 2);
  const bad: string[] = [];
  for (const side of [before, after])
    for (const m of [side.gv, side.hv])
      for (const [url, body] of m) for (const k of jsonKeys(body)) if (FORBIDDEN.includes(k) || k === 'runs') bad.push(`${url}:${k}`);
  console.log('endpoints', [...after.gv.keys(), ...after.hv.keys()].join(' '));
  expect(bad).toEqual([]);
  // điểm xếp hạng, tiến độ, dashboard không đổi sau khi chơi
  const strip = (v: any): any => JSON.parse(JSON.stringify(v, (k, x) => (['requestId', 'now', 'generatedAt', 'serverNow', 'lastActiveAt', 'lastLoginAt'].includes(k) ? undefined : x)));
  const changed: string[] = [];
  for (const [b, a] of [[before.gv, after.gv], [before.hv, after.hv]] as const)
    for (const [url, body] of a) if (b.has(url) && JSON.stringify(strip(b.get(url))) !== JSON.stringify(strip(body))) changed.push(url);
  console.log('changed', changed);
  expect(changed.filter((u) => /scor|rank|dashboard|standing|xep-hang|progress|leader|classes/.test(u))).toEqual([]);
});
