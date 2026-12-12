import { expect, test } from '@playwright/test';
import { api, call, city, closeOpened, dist, newPage, rawEvents, rawJoin } from './helpers';

test.afterEach(closeOpened);

test('[020:NFR-5] TC-079 forged requests are all refused and change nothing; a move to an unwalkable point is walked to the nearest walkable point by the server', async ({ browser }) => {
  test.setTimeout(240_000);
  const w = await city(browser, ['Giả Một', 'Giả Hai', 'Giả Ba', 'Giả Bốn']);
  const other = await city(browser, ['Khác Một']);
  const [a, b, c, d] = w.hvs;
  const A = await rawJoin(a!);
  const B = await rawJoin(b!);
  const C = await rawJoin(c!);
  const D = await rawJoin(d!);
  const X = await rawJoin(other.hvs[0]!);
  void X;
  const refused: [string, number][] = [];
  const no = async (what: string, r: Promise<{ status: number; body: any }>) => {
    const x = await r;
    refused.push([what, x.status]);
    expect(x.status, `${what} → ${JSON.stringify(x.body)}`).toBeGreaterThanOrEqual(400);
  };
  // messages: someone else's cid, blank, 201 characters, too fast
  await no('cid of B', call(a!.page, 'POST', '/api/city/channel', { cid: B, text: 'giả danh' }));
  await no('blank', call(a!.page, 'POST', '/api/city/channel', { cid: A, text: '  ' }));
  await no('201', call(a!.page, 'POST', '/api/city/channel', { cid: A, text: 'x'.repeat(201) }));
  await api(a!.page, 'POST', '/api/city/channel', { cid: A, text: 'hợp lệ' });
  await no('too fast', call(a!.page, 'POST', '/api/city/channel', { cid: A, text: 'quá nhanh' }));
  // invitations: far, busy, other workspace
  await api(d!.page, 'POST', '/api/city/move', { cid: D, to: { x: -5.6, z: -7.2 } });
  await a!.page.waitForTimeout(4000);
  await no('far', call(a!.page, 'POST', '/api/city/invites', { cid: A, to: d!.id }));
  const inv = await api(b!.page, 'POST', '/api/city/invites', { cid: B, to: c!.id });
  await no('busy', call(a!.page, 'POST', '/api/city/invites', { cid: A, to: b!.id }));
  await no('other workspace', call(a!.page, 'POST', '/api/city/invites', { cid: A, to: other.hvs[0]!.id }));
  // accept an invitation that is not mine
  await no('accept not mine', call(a!.page, 'POST', `/api/city/invites/${inv.inviteId}/accept`, { cid: A }));
  await no('accept with cid of C', call(a!.page, 'POST', `/api/city/invites/${inv.inviteId}/accept`, { cid: C }));
  // an expired one
  await a!.page.waitForTimeout(31_000);
  await no('accept expired', call(c!.page, 'POST', `/api/city/invites/${inv.inviteId}/accept`, { cid: C }));
  // streams of the GV / without a session
  const gs = await w.g.page.request.get('/api/city/stream?tab=gv');
  refused.push(['GV stream', gs.status()]);
  expect(gs.status()).toBe(404);
  const { page: anon } = await newPage(browser);
  const as = await anon.request.get('/api/city/stream?tab=anon');
  refused.push(['no session stream', as.status()]);
  expect(as.status()).toBe(401);
  // nothing changed: one message only, no chat
  const ch = await api(b!.page, 'GET', '/api/city/channel');
  expect(ch.messages.map((m: any) => m.text)).toEqual(['hợp lệ']);
  const evB = await rawEvents(b!.page);
  expect(evB.some((e) => e.type === 'chatOpen')).toBe(false);
  // move to the fountain (an obstacle): the server walks A to the nearest walkable point
  await api(a!.page, 'POST', '/api/city/move', { cid: A, to: { x: 0, z: 0 } });
  await b!.page.waitForTimeout(1500);
  const mv = (await rawEvents(b!.page)).filter((e) => e.type === 'move' && e.id === a!.id).at(-1);
  const end = mv.walk.path.at(-1);
  console.log('TC-079 refused', JSON.stringify(refused), 'move end', JSON.stringify(end));
  expect(dist(end, { x: 0, z: 0 })).toBeGreaterThan(0.5);
});
