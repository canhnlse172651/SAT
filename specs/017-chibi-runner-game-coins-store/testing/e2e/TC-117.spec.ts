import { expect, test } from '@playwright/test';
import { api, closeOpened, hvOf, newHv, newWorkspace, rid, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-13.1] TC-117 mỗi HV chỉ thấy dữ liệu trò chơi của chính mình', async ({ browser }) => {
  test.setTimeout(90_000);
  const h1 = await newHv(browser); // hv1, hv2: HV mới của workspace Cô Lan (dữ liệu sạch)
  const h2 = await newHv(browser);
  const w = await newWorkspace(browser);
  const hb = await hvOf(browser, w.page);
  const plan = [
    { h: h1, w: { balance: 1111, earnedToday: 11, best: 101, owned: [] as string[] }, buy: 'hat:cap' },
    { h: h2, w: { balance: 2222, earnedToday: 22, best: 202, owned: [] as string[] }, buy: 'hat:beanie' },
    { h: hb, w: { balance: 3333, earnedToday: 33, best: 303, owned: [] as string[] }, buy: 'hat:bow' },
  ];
  for (const p of plan) {
    await wallet(p.h.page, p.w);
    await api(p.h.page, 'POST', '/api/store/purchases', { itemId: p.buy, price: 150, requestId: rid() });
  }
  for (const p of plan) {
    const g = await api(p.h.page, 'GET', '/api/game');
    expect(g.wallet.balance).toBe(p.w.balance - 150);
    expect(g.wallet.earnedToday).toBe(p.w.earnedToday);
    expect(g.wallet.best).toBe(p.w.best);
    const tx = (await api(p.h.page, 'GET', '/api/game/transactions')).items;
    expect(tx.length).toBe(1);
    expect(tx[0].amount).toBe(-150);
    const s = await api(p.h.page, 'GET', '/api/store');
    expect(s.items.filter((i: { owned: boolean }) => i.owned).map((i: { id: string }) => i.id)).toEqual([p.buy]);
    // không có tham số để xem dữ liệu của người khác: tham số lạ bị bỏ qua
    const other = plan.find((x) => x !== p)!.h.id;
    expect((await api(p.h.page, 'GET', `/api/game?userId=${other}`)).wallet).toEqual(g.wallet);
    expect((await api(p.h.page, 'GET', `/api/game/transactions?userId=${other}`)).items).toEqual(tx);
    expect((await api(p.h.page, 'GET', `/api/store?userId=${other}`)).balance).toBe(s.balance);
  }
});
