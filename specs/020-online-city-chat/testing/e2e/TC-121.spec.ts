/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { api, card, closeOpened, evidence, hvOf, newPage, newWorkspace, openCity, player, uid } from './helpers';
import { curriculum, newClass, tapBody, waitProfile } from './profile-helpers';

test.afterEach(closeOpened);

test('[020:AC-16.4] TC-121 the profile answer has exactly id, name, avatarUrl, coverUrl, classLine — no email, phone, note, score, progress, xu, missions or figure code; the box shows none of them', async ({ browser }) => {
  test.setTimeout(240_000);
  const g = await newWorkspace(browser);
  const a = await hvOf(browser, g.page, 'Trần An');
  // B: an HV with email, phone and a GV note (T10 fields), in an active class (ranking row), with xu and today's missions
  const bName = 'Phan Thị Bích';
  const email = `bich+${uid()}@sat.dev`;
  const phone = '0912345678';
  const note = `Ghi chú GV ${uid()}`;
  const s = await api<{ id: string }>(g.page, 'POST', '/api/students', { displayName: bName, email, phone, note });
  await api(g.page, 'POST', `/api/students/${s.id}/activate`);
  const bp = await newPage(browser);
  await api(bp.page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  const b = { ...bp, id: s.id, name: bName };
  const cur = await curriculum(g.page, `TC-121 GT ${uid()}`);
  const cls = await newClass(g.page, cur, [b.id], `Lớp TC121 ${uid().slice(-4)}`, -1);
  await bp.page.goto('/khong-tim-thay');
  await api(bp.page, 'POST', '/api/dev/game/wallet', { balance: 4321 });
  const figure = await api<any>(bp.page, 'GET', '/api/me/figure');

  await openCity(a.page);
  await openCity(b.page); // S26 draws B's missions of today
  const missions = await api<any>(b.page, 'GET', '/api/missions/today').catch(() => null);
  console.log('TC-121 B missions of today:', JSON.stringify(missions)?.slice(0, 200));
  await expect.poll(async () => (await player(a.page, b.id))?.near, { timeout: 10_000 }).toBe(true);

  // 1. GET /api/city/players/{idB}/profile from A's session
  const res = await a.page.request.get(`/api/city/players/${b.id}/profile`);
  expect(res.status()).toBe(200);
  const body = await res.json();
  console.log('TC-121 profile answer:', JSON.stringify(body));
  expect(Object.keys(body).sort()).toEqual(['avatarUrl', 'classLine', 'coverUrl', 'id', 'name']);
  expect(body.id).toBe(b.id);
  expect(body.name).toBe(bName);
  expect(body.classLine).toBe(cls.name);
  const raw = JSON.stringify(body);
  const secrets = [email, phone, note, '4321', figure?.code].filter((x): x is string => typeof x === 'string' && x.length > 0);
  for (const x of secrets) expect(raw, `answer leaks ${x}`).not.toContain(x);

  // 2. the box: all its text and its accessibility tree
  await tapBody(a.page, b.id);
  await waitProfile(a.page, b.id, 'ok', 2000);
  const box = card(a.page, bName);
  const text = (await box.innerText()).replace(/\s+/g, ' ');
  const tree = await box.ariaSnapshot();
  console.log('TC-121 box text:', text);
  console.log('TC-121 box tree:\n' + tree);
  for (const x of [...secrets, 'xu', 'Email', 'Số điện thoại', 'Ghi chú', 'Điểm', 'Hạng', 'Nhiệm vụ', 'Tiến độ'])
    for (const where of [text, tree]) expect(where.toLowerCase(), `box shows ${x}`).not.toContain(x.toLowerCase());
  // no way to S10 / S12 or another screen from the box
  await expect(box.getByRole('link')).toHaveCount(0);
  await evidence(a.page, 'TC-121', 1);
});
