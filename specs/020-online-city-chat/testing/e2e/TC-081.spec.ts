import { expect, test } from '@playwright/test';
import { api, call, city, closeOpened, rawClose, rawJoin, serverLog } from './helpers';

test.afterEach(closeOpened);

test('[020:NFR-7] TC-081 every city action leaves a city.* log line with time, userId, workspaceId, action, result — never content, Họ tên or e-mail', async ({ browser }) => {
  test.setTimeout(240_000);
  const start = (await serverLog()).length;
  const { g, hvs: [a, b, c, d] } = await city(browser, ['Log Một', 'Log Hai', 'Log Ba', 'Log Bốn']);
  const A = await rawJoin(a!);
  const B = await rawJoin(b!);
  const C = await rawJoin(c!);
  const secret = `noidung${Date.now()}`;
  // send, refused (rate), invitations with 5 outcomes, chat, block / unblock, lock / delete
  await api(a!.page, 'POST', '/api/city/channel', { cid: A, text: `${secret} kênh` });
  await call(a!.page, 'POST', '/api/city/channel', { cid: A, text: `${secret} nhanh` });
  await a!.page.waitForTimeout(1200);
  const inv = await api(a!.page, 'POST', '/api/city/invites', { cid: A, to: b!.id });
  await call(c!.page, 'POST', '/api/city/invites', { cid: C, to: b!.id }); // busy
  await api(b!.page, 'POST', `/api/city/invites/${inv.inviteId ?? inv.id}/accept`, { cid: B });
  await a!.page.waitForTimeout(1200);
  await api(a!.page, 'POST', '/api/city/chat/messages', { cid: A, text: `${secret} riêng` });
  await api(a!.page, 'POST', '/api/city/chat/end', { cid: A });
  const i2 = await api(a!.page, 'POST', '/api/city/invites', { cid: A, to: c!.id });
  await api(c!.page, 'POST', `/api/city/invites/${i2.inviteId ?? i2.id}/decline`, { cid: C });
  const i3 = await api(a!.page, 'POST', '/api/city/invites', { cid: A, to: c!.id });
  await api(a!.page, 'POST', `/api/city/invites/${i3.inviteId ?? i3.id}/cancel`, { cid: A });
  await api(a!.page, 'POST', '/api/city/blocks', { userId: c!.id });
  await api(a!.page, 'DELETE', `/api/city/blocks/${c!.id}`);
  const D = await rawJoin(d!);
  void D;
  await api(g.page, 'POST', `/api/students/${c!.id}/lock`);
  await api(g.page, 'DELETE', `/api/students/${d!.id}`);
  await a!.page.waitForTimeout(5000);
  await rawClose(b!.page);
  await api(b!.page, 'POST', '/api/city/leave', { cid: B });
  await a!.page.waitForTimeout(1000);
  const lines = (await serverLog()).slice(start).split('\n').filter((l) => l.includes('"city.'));
  console.log('TC-081 lines', lines.length, [...new Set(lines.map((l) => JSON.parse(l).action ?? JSON.parse(l).msg))].join(','));
  const parsed = lines.map((l) => JSON.parse(l));
  for (const p of parsed) {
    expect(p.time).toBeTruthy();
    expect(p.workspaceId, JSON.stringify(p)).toBeTruthy();
    expect(p.userId, JSON.stringify(p)).toBeTruthy();
    expect(p.action).toMatch(/^city\./);
    expect(p.result).toBeTruthy();
  }
  const actions = new Set(parsed.map((p) => `${p.action}:${p.result}`));
  console.log('TC-081 actions', [...actions].join(' '));
  for (const need of ['join', 'leave', 'message', 'invite', 'chat', 'block']) expect([...actions].some((x) => x.startsWith(`city.${need}`)), need).toBe(true);
  const all = (await serverLog()).slice(start);
  expect(all).not.toContain(secret);
  for (const hv of [a!, b!, c!, d!]) {
    expect(all).not.toContain(hv.name);
    expect(all).not.toContain(hv.email!);
  }
});
