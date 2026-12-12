import { expect, test } from '@playwright/test';
import { NOT_FOUND, T11, call, closeAll, evidence, hvPage, myProfile, newGv, savePhoto, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-13.4] TC-041 a GV of another workspace: 404 NOT_FOUND on hv1\'s photo (GET / DELETE / address), A05 in the app; hv1\'s photo unchanged', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const one = await hvPage(browser, hv1.id);
  await one.page.goto('/hv');
  expect((await savePhoto(one.page, 'avatar', '#bcbd22')).status).toBe(201);
  const before = (await myProfile(one.page)).avatar;
  const fileId = /profile-photos\/([^?]+)/.exec(before.url)![1]!;
  const other = await newGv(browser);
  const g = other.page;
  // 1. GET and DELETE with the other GV's session
  const results: string[] = [];
  for (const [m, path] of [
    ['GET', `/api/students/${hv1.id}/photos/avatar`],
    ['DELETE', `/api/students/${hv1.id}/photos/avatar?expected=${fileId}`],
    ['GET', `/api/students/${hv1.id}/photos/cover`],
    ['GET', before.url],
  ] as const) {
    const r = await call(g, m, path);
    results.push(`${m} ${path} → ${r.status} ${r.body?.error?.code ?? ''}`);
    expect(r.status, `${m} ${path}`).toBe(404);
    expect(r.body?.error?.code, `${m} ${path}`).toBe('NOT_FOUND');
    expect(JSON.stringify(r.body)).not.toContain('Học viên Một');
  }
  // The app's DELETE always carries ?expected=<fileId> (the contract); a bare DELETE is only observed (reported).
  const bare = await call(g, 'DELETE', `/api/students/${hv1.id}/photos/avatar`);
  results.push(`DELETE (no ?expected) → ${bare.status} ${bare.body?.error?.code ?? ''}`);
  expect(bare.status, 'bare DELETE is refused').toBeGreaterThanOrEqual(400);
  expect(JSON.stringify(bare.body)).not.toContain('Học viên Một');
  console.log(`[TC-041] ${results.join(' | ')}`);
  // 2. the other GV's app: T11 (hv1 not there), the student's address, the photo address
  await g.goto(T11);
  await expect(g.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(g.getByText('Học viên Một')).toHaveCount(0);
  // The GV app opens a student's photo only from T11 (hv1 is not listed) or T15 /gv/hoc-vien/<id> (009, not built yet:
  // "Đang xây dựng"). A05 is expected there once T15 exists; until then: no data of hv1 on that address.
  await g.goto(`/gv/hoc-vien/${hv1.id}`);
  const a05 = g.getByText(NOT_FOUND, { exact: true });
  const placeholder = g.getByText(/Đang xây dựng/);
  await expect(a05.or(placeholder).first()).toBeVisible();
  if (await placeholder.count()) {
    test.info().annotations.push({ type: 'blocked-step', description: 'A05 in the GV app not reachable: T15 (/gv/hoc-vien/<id>, module 009) is still the "Đang xây dựng" placeholder; T11 does not list hv1.' });
    console.log('[TC-041] /gv/hoc-vien/<hv1>: T15 placeholder (009 not built) — A05 not reachable in the GV app');
  } else await expect(a05).toBeVisible();
  await expect(g.getByText('Học viên Một')).toHaveCount(0);
  await evidence(g, 'TC-041', 1);
  const nav = await g.goto(before.url);
  console.log(`[TC-041] photo address in the other GV's browser: ${nav?.status()}`);
  expect(nav?.status()).toBe(404);
  await evidence(g, 'TC-041', 2);
  // hv1's photo unchanged
  expect((await myProfile(one.page)).avatar.url).toBe(before.url);
  expect((await one.page.request.get(before.url)).status()).toBe(200);
});
