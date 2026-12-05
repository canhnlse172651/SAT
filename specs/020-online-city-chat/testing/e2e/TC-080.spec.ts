import { expect, test } from '@playwright/test';
import { api, call, city, closeOpened, findInDb, rawEvents, rawJoin, resetClock, serverLog } from './helpers';

test.afterEach(closeOpened);

test('[020:NFR-6] TC-080 isolation and privacy: 0 fields of another workspace, 0 bytes of private content stored or logged, 0 messages older than 24 h, the GV gets 404 everywhere', async ({ browser }) => {
  test.setTimeout(420_000);
  const w1 = await city(browser, ['P1 Một', 'P1 Hai', 'P1 Ba']);
  const w2 = await city(browser, ['P2 Một', 'P2 Hai', 'P2 Ba']);
  const all = [...w1.hvs, ...w2.hvs];
  const cid: Record<string, string> = {};
  for (const hv of all) cid[hv.id] = await rawJoin(hv);
  const tag = `kin${Date.now()}`;
  // 100 test chats: pairs (1,2) of each workspace, one private message each, then end
  for (let k = 0; k < 50; k++) {
    for (const [x, y] of [[w1.hvs[0]!, w1.hvs[1]!], [w2.hvs[0]!, w2.hvs[1]!]] as const) {
      const [from, to] = k % 2 ? [y, x] : [x, y];
      const inv = await api(from.page, 'POST', '/api/city/invites', { cid: cid[from.id], to: to.id });
      await api(to.page, 'POST', `/api/city/invites/${inv.inviteId}/accept`, { cid: cid[to.id] });
      await api(from.page, 'POST', '/api/city/chat/messages', { cid: cid[from.id], text: `${tag}-${k}` });
      await api(to.page, 'POST', '/api/city/chat/end', { cid: cid[to.id] });
    }
    await w1.hvs[0]!.page.waitForTimeout(3100); // each sender ≤ 20 messages / minute
  }
  for (const hv of all) await api(hv.page, 'POST', '/api/city/channel', { cid: cid[hv.id], text: `công khai ${hv.name}` });
  // 1. events: 0 fields of the other workspace
  for (const [ws, other] of [[w1.hvs, w2.hvs], [w2.hvs, w1.hvs]] as const)
    for (const hv of ws) {
      const blob = JSON.stringify(await rawEvents(hv.page));
      for (const o of other) expect(blob).not.toContain(o.id);
      if (hv === ws[2]) expect(blob, 'a third HV gets no private content').not.toContain(tag);
    }
  // 2. no private content in MongoDB or the log
  expect(await findInDb(tag)).toEqual([]);
  expect(await serverLog()).not.toContain(tag);
  // 3. nothing older than 24 h through any API
  await api(w1.g.page, 'POST', '/api/dev/clock', { advanceMs: 24 * 3600_000 + 60_000 });
  try {
    for (const hv of all) expect((await api(hv.page, 'GET', '/api/city/channel')).messages).toEqual([]);
  } finally {
    await resetClock(w1.g.page);
  }
  // 4. the GV on every city API
  const routes: [string, string, unknown?][] = [
    ['GET', '/api/city/stream?tab=gv'], ['POST', '/api/city/beat', { cid: 'x' }], ['POST', '/api/city/leave', { cid: 'x' }],
    ['POST', '/api/city/move', { cid: 'x', to: { x: 0, z: 0 } }], ['GET', '/api/city/me'], ['POST', '/api/city/rules'],
    ['POST', '/api/city/blocks', { userId: all[0]!.id }], ['DELETE', `/api/city/blocks/${all[0]!.id}`], ['GET', '/api/city/channel'],
    ['POST', '/api/city/channel', { cid: 'x', text: 'hi' }], ['POST', '/api/city/invites', { cid: 'x', to: all[0]!.id }],
    ['POST', '/api/city/invites/abc/accept', { cid: 'x' }], ['POST', '/api/city/invites/abc/decline', { cid: 'x' }],
    ['POST', '/api/city/invites/abc/cancel', { cid: 'x' }], ['POST', '/api/city/chat/messages', { cid: 'x', text: 'hi' }],
    ['POST', '/api/city/chat/end', { cid: 'x' }],
  ];
  for (const [m, p, body] of routes) {
    const r = m === 'GET' && p.includes('stream') ? { status: (await w1.g.page.request.get(p)).status() } : await call(w1.g.page, m, p, body);
    expect(r.status, `${m} ${p}`).toBe(404);
  }
});
