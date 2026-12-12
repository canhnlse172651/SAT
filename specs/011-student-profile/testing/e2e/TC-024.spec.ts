import { expect, test } from '@playwright/test';
import { ORIGIN, S02, S09, S12, closeAll, curriculum, deadline, hvPage, newClass, newCtx, newGv, savePhoto, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-14.1] [011:AC-14.2] [011:AC-14.3] [011:NFR-4] [011:NFR-5] TC-024 photo address served only to the owner, classmates and the GV; no e-mail / phone of others sent to an HV', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một', { phone: '0912345678', note: 'ghi chú riêng' });
  const hv2 = await student(gv.page, 'Học viên Hai', { phone: '0911111111' });
  const hv3 = await student(gv.page, 'Học viên Ba', { phone: '0933333333' });
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-024 HSK1-K12', -1);
  await newClass(gv.page, cur.id, [hv3.id], 'TC-024 Lớp khác', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const one = await hvPage(browser, hv1.id);
  const two = await hvPage(browser, hv2.id);
  const three = await hvPage(browser, hv3.id);
  await submit(one.page, k12.id, cur.sets[0]![0]!, 8, 10);
  await submit(two.page, k12.id, cur.sets[0]![0]!, 6, 10);
  await one.page.goto('/hv');
  expect((await savePhoto(one.page, 'avatar')).status).toBe(201);
  const other = await newGv(browser);

  // 1. the address of hv1's avatar from the ranking (hv2's session)
  const rk = await two.page.request.get(`/api/learn/ranking/${k12.id}`);
  const rkText = await rk.text();
  const m = /"(\/api\/profile-photos\/[^"]+)"/.exec(rkText);
  expect(m, 'the ranking carries the avatar address').toBeTruthy();
  const url = m![1]!;
  const fileId = /profile-photos\/([^?]+)/.exec(url)![1]!;
  // 2. open it with each session
  const anon = await newCtx(browser);
  const res: Record<string, number> = {};
  for (const [who, p] of [['hv1', one.page], ['hv2', two.page], ['GV Cô Lan', gv.page], ['hv3', three.page], ['GV khác', other.page], ['chưa đăng nhập', anon.page]] as const)
    res[who] = (await p.request.get(url)).status();
  console.log(`[TC-024] ${JSON.stringify(res)}`);
  expect(res['hv1']).toBe(200);
  expect(res['hv2']).toBe(200);
  expect(res['GV Cô Lan']).toBe(200);
  expect(res['hv3']).toBe(404);
  expect(res['GV khác']).toBe(404);
  expect([401, 404]).toContain(res['chưa đăng nhập']);
  // 3. the generic file route refuses it
  const files = await two.page.request.get(`/api/files/${fileId}`);
  console.log(`[TC-024] /api/files/<file> (hv2): ${files.status()}`);
  expect(files.status()).toBeGreaterThanOrEqual(400);
  // 4. every response of S02 "Thành viên", S09 and S12 in hv2's session
  const bodies: string[] = [];
  two.page.on('response', async (r) => {
    if (r.url().includes('/api/') && (r.headers()['content-type'] ?? '').includes('json')) bodies.push(`${r.url()}\n${await r.text().catch(() => '')}`);
  });
  await two.page.goto(S02(k12.id));
  await two.page.getByRole('button', { name: /^Thành viên \(\d+\)/ }).click();
  await expect(two.page.getByText('Học viên Một').first()).toBeVisible();
  await two.page.goto(S09(k12.id));
  await expect(two.page.getByText('Học viên Một').first()).toBeVisible();
  await two.page.goto(S12(hv1.id));
  await expect(two.page.locator('[data-screen="S12"]').getByRole('heading', { level: 1 })).toHaveText('Học viên Một');
  await two.page.waitForTimeout(800);
  const all = bodies.join('\n');
  expect(bodies.length).toBeGreaterThan(2);
  for (const secret of [hv1.email, hv3.email, '0912345678', '0933333333', 'ghi chú riêng', 'TC-024 Lớp khác'])
    expect(all, `no "${secret}" sent to hv2`).not.toContain(secret);
  const emails = all.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g) ?? [];
  expect(emails.filter((e) => e !== hv2.email), 'no e-mail of another HV').toEqual([]);
  void ORIGIN;
});
