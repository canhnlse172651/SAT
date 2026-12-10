/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON and log lines */
import { expect, test, type Page } from '@playwright/test';
import { ORIGIN, city, closeOpened, hvOf, MAP, newWorkspace, openCity, player, serverLog, state } from './helpers';
import { savePhoto } from './profile-helpers';

test.afterEach(closeOpened);

const ask = async (page: Page, id: string) => {
  const r = await page.request.get(`/api/city/players/${encodeURIComponent(id)}/profile`);
  const text = await r.text();
  let body: any = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return { status: r.status(), body };
};
/** The 404 answer without its request id (the same for every refused case). */
const shape = (r: { status: number; body: any }) => {
  const { requestId, ...rest } = r.body?.error ?? {};
  void requestId;
  return { status: r.status, error: rest, keys: Object.keys(r.body ?? {}) };
};
/** Leaves S26 like a user ("Quay lại") and waits until the other side no longer sees them. */
async function leave(page: Page, other: Page, id: string) {
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect.poll(async () => (await player(other, id)) ?? null, { timeout: 12_000 }).toBeNull();
}

test('[020:AC-16.8] TC-125 the profile (and photo) answers only while both HVs are in the same city: one uniform 404 for left / not-in-city / bad id / self / other workspace / GV, 401 without a session; the log has ids only', async ({ browser }) => {
  test.setTimeout(300_000);
  const [aName, bName] = ['Trần An', 'Phan Thị Bích'];
  const { g, hvs: [a, b] } = await city(browser, [aName, bName]);
  // B has an avatar; A and B share no class
  await savePhoto(b!.page, 'avatar', '#1f6f8b');
  await openCity(a!.page);
  await openCity(b!.page);
  await expect.poll(async () => (await state(a!.page)).players?.length ?? 0, { timeout: 10_000 }).toBe(1);

  // (a) 200, and B's avatar address answers 200 while both are in the city
  const ok = await ask(a!.page, b!.id);
  expect(ok.status).toBe(200);
  expect(ok.body.id).toBe(b!.id);
  const avatarUrl: string = ok.body.avatarUrl;
  expect(avatarUrl, 'B has an avatar').toMatch(/^\/api\/profile-photos\//);
  expect((await a!.page.request.get(avatarUrl)).status(), 'photo while both are in the city').toBe(200);

  const refused: Record<string, ReturnType<typeof shape>> = {};
  // (b) B leaves the city → 404; the photo → 404 (no shared class)
  await leave(b!.page, a!.page, b!.id);
  refused.b = shape(await ask(a!.page, b!.id));
  const photoAfter = (await a!.page.request.get(avatarUrl)).status();
  console.log('TC-125 photo after B left', photoAfter);
  expect(photoAfter, 'photo after B left').toBe(404);

  // (c) B back in, A leaves → 404
  await openCity(b!.page, { path: MAP });
  await expect.poll(async () => (await player(a!.page, b!.id)) ?? null, { timeout: 10_000 }).not.toBeNull();
  expect((await ask(a!.page, b!.id)).status, 'both in again').toBe(200);
  await leave(a!.page, b!.page, a!.id);
  refused.c = shape(await ask(a!.page, b!.id));

  // (d) A back in: "xyz", a 25-character id, A's own id
  await openCity(a!.page, { path: MAP });
  await expect.poll(async () => (await player(a!.page, b!.id)) ?? null, { timeout: 10_000 }).not.toBeNull();
  refused.dXyz = shape(await ask(a!.page, 'xyz'));
  refused.d25 = shape(await ask(a!.page, `${b!.id}a`));
  refused.dSelf = shape(await ask(a!.page, a!.id));

  // (e) D of another workspace, in D's city
  const g2 = await newWorkspace(browser);
  const d = await hvOf(browser, g2.page, 'Đinh Dung');
  await openCity(d.page);
  refused.e = shape(await ask(a!.page, d.id));

  // (f) the GV of the workspace asks for B
  refused.f = shape(await ask(g.page, b!.id));

  console.log('TC-125 refused', JSON.stringify(refused));
  // the app-wide A05 answer: NOT_FOUND with "Không tìm thấy nội dung bạn yêu cầu." (ADR-0006), byte-identical for every case
  const uniform = refused.b!;
  expect(uniform.status).toBe(404);
  expect(uniform.error.code).toBe('NOT_FOUND');
  expect(uniform.error.message).toMatch(/^Không tìm thấy nội dung/);
  expect(uniform.keys).toEqual(['error']);
  for (const [k, v] of Object.entries(refused)) expect(v, `(${k}) the same 404 as (b)`).toEqual(uniform);

  // (g) no session → 401
  const anon = await browser.newContext({ baseURL: ORIGIN });
  const g401 = await anon.request.get(`/api/city/players/${b!.id}/profile`);
  expect(g401.status()).toBe(401);
  await anon.close();

  // the log: city.profile.view lines carry ids only, never a name or an email
  await new Promise((r) => setTimeout(r, 500));
  const lines = (await serverLog()).split(/\r?\n/).filter((l) => l.includes('city.profile.view'));
  const mine = lines.filter((l) => l.includes(a!.id) || l.includes(b!.id) || l.includes(d.id));
  console.log('TC-125 log lines', mine.length, mine.slice(0, 3).join('\n'));
  expect(mine.length, 'city.profile.view logged').toBeGreaterThanOrEqual(7);
  for (const l of mine) {
    const o = JSON.parse(l);
    expect(o.userId, 'userId logged').toBeTruthy();
    for (const pii of [aName, bName, 'Đinh Dung', a!.email!, b!.email!, d.email!]) expect(l, `log line leaks ${pii}`).not.toContain(pii);
  }
  const okLine = mine.map((l) => JSON.parse(l)).find((o) => o.result === 'ok' && o.targetId === b!.id);
  expect(okLine?.userId).toBe(a!.id);
});
