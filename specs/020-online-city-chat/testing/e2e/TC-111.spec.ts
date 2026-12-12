import { expect, test } from '@playwright/test';
import { call, city, closeOpened, dist, evidence, openCity, player, rawJoin } from './helpers';

test.afterEach(closeOpened);

// 10 distinct walkable points near the plaza (checked with @sat/shared buildWalkGrid / isWalkable); P10 is the last one
const P = [[-6, 6], [-4.6, 7.2], [-3.2, 6], [-1, 7.4], [-0.4, 6], [1, 7.2], [2.4, 6], [3, 6.4], [3.8, 4.6], [6.6, 8.4]].map(([x, z]) => ({ x: x!, z: z! }));

test('[020:AC-2.6] TC-111 10 walk commands in 1 s are all accepted, B receives at most 5 "move" events of A per second, ≥ 200 ms apart, the last one to P10, and A stops at P10', async ({ browser }) => {
  test.setTimeout(120_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  const aCid = await rawJoin(a!);
  // B: S26 open (its SSE stream), each "move" event recorded with its arrival time (read-only instrumentation)
  await b!.page.addInitScript(() => {
    const w = window as any;
    w.__moves = [];
    const add = EventSource.prototype.addEventListener;
    const seen = new WeakSet<object>();
    EventSource.prototype.addEventListener = function (this: EventSource, type: string, fn: any, opts?: any) {
      if (!seen.has(this)) {
        seen.add(this);
        add.call(this, 'move', (ev: any) => w.__moves.push({ t: performance.now(), d: JSON.parse(ev.data) }));
      }
      return add.call(this, type, fn, opts);
    } as any;
  });
  await openCity(b!.page);
  await expect.poll(async () => !!(await player(b!.page, a!.id)), { timeout: 5000 }).toBe(true);
  await b!.page.evaluate(() => ((window as any).__moves = []));
  // 1. 10 POST /api/city/move ~100 ms apart
  const answers: { status: number; body: unknown }[] = [];
  for (const to of P) {
    answers.push(await call(a!.page, 'POST', '/api/city/move', { cid: aCid, to }));
    await a!.page.waitForTimeout(100);
  }
  console.log('TC-111 answers', JSON.stringify(answers.map((r) => r.status)));
  for (const r of answers) expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  // 2. B's "move" events of A over 2 s, then A's final position on B
  await b!.page.waitForTimeout(2000);
  const moves: { t: number; d: any }[] = (await b!.page.evaluate(() => (window as any).__moves)).filter((m: any) => m.d.id === a!.id);
  const gaps = moves.slice(1).map((m, i) => Math.round(m.t - moves[i]!.t));
  console.log('TC-111 move events', moves.length, 'gaps ms', JSON.stringify(gaps));
  expect(moves.length).toBeGreaterThan(0);
  for (const g of gaps) expect(g, 'gap between two move events').toBeGreaterThanOrEqual(180);
  for (let i = 0; i < moves.length; i++) {
    const inSecond = moves.filter((m) => m.t >= moves[i]!.t && m.t < moves[i]!.t + 1000).length;
    expect(inSecond, 'move events in one second').toBeLessThanOrEqual(5);
  }
  const last = moves.at(-1)!.d.walk.path.at(-1);
  expect(dist(last, P[9]!), 'last event goes to P10').toBeLessThanOrEqual(0.83);
  // A stops at P10 on B's map
  await expect.poll(async () => (await player(b!.page, a!.id))?.walking, { timeout: 30_000 }).toBe(false);
  const pa = await player(b!.page, a!.id);
  console.log('TC-111 A on B', JSON.stringify(pa));
  expect(dist(pa, P[9]!), 'A stops at P10 on B').toBeLessThanOrEqual(0.83);
  await evidence(b!.page, 'TC-111', 1);
});
