import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { DAY, NOT_FOUND, S02, S09, S12, api, call, closeAll, curriculum, deadline, evidence, hvPage, myProfile, newClass, newGv, savePhoto, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-11.4] [011:AC-18.3] TC-035 a deleted classmate: S12 → A05, gone from "Thành viên" and S09 at once, old photo not served, photo + figure purged within 24 h', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-035 HSK1-K12', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const one = await hvPage(browser, hv1.id);
  await submit(one.page, k12.id, cur.sets[0]![0]!, 7, 10); // hv1 only — hv2 has no submission
  const two = await hvPage(browser, hv2.id);
  await two.page.goto('/hv');
  expect((await savePhoto(two.page, 'avatar', '#ff7f0e')).status).toBe(201);
  await api(two.page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  const oldUrl = (await myProfile(two.page)).avatar.url as string;
  const code = (await api<any>(gv.page, 'GET', `/api/dev/profile/${hv2.id}`)).figure as string;
  expect(code).toBeTruthy();
  const page = one.page;
  // before: hv1 sees hv2's photo and figure
  expect((await page.request.get(oldUrl)).status(), 'old photo served before').toBe(200);
  const before = await api<any>(page, 'GET', `/api/learn/ranking/${k12.id}`);
  expect(JSON.stringify(before.figures), 'hv2\'s figure on S09 before').toContain(code);
  // 1. the GV deletes hv2
  await api(gv.page, 'DELETE', `/api/students/${hv2.id}`, undefined, 204);
  // 2. hv1: S12, S02 "Thành viên", S09, the old photo address
  await page.goto(S12(hv2.id));
  await expect(page.getByText(NOT_FOUND, { exact: true })).toBeVisible();
  await evidence(page, 'TC-035', 1);
  await page.goto(S02(k12.id));
  await page.getByRole('button', { name: /^Thành viên \(\d+\)/ }).click();
  await expect(page.getByRole('heading', { name: 'Thành viên (1)' })).toBeVisible();
  const list = page.locator('[data-screen="S02"] ul.hv-list');
  await expect(list.locator('li')).toHaveCount(1);
  await expect(list).toContainText('Học viên Một');
  await expect(list.getByText('Học viên Hai')).toHaveCount(0);
  await evidence(page, 'TC-035', 2);
  const rankingRes = page.waitForResponse((r) => r.url().includes(`/api/learn/ranking/${k12.id}`));
  await page.goto(S09(k12.id));
  const after = await (await rankingRes).json();
  console.log(`[TC-035] hv2 code ${code}; S09 figures after delete ${JSON.stringify(after.figures)}`);
  expect(JSON.stringify(after.figures), 'hv2\'s figure is gone from S09 on that load').not.toContain(code);
  await expect(page.locator('[data-figures]')).toHaveAttribute('data-figures', /.+/, { timeout: 20_000 });
  expect(await page.locator('[data-figures]').getAttribute('data-figures')).not.toContain(code);
  await expect(page.getByText('Học viên Hai')).toHaveCount(0);
  await evidence(page, 'TC-035', 3);
  const old = await page.request.get(oldUrl);
  console.log(`[TC-035] old photo address after delete: ${old.status()}`);
  expect(old.status(), 'old photo not served').toBe(404);
  // 3. 24 hours later (server clock, reset at once): no photo, no saved figure
  const now = await api<any>(gv.page, 'GET', `/api/dev/profile/${hv2.id}`);
  console.log(`[TC-035] stored right after delete: ${JSON.stringify(now)}`);
  try {
    await call(gv.page, 'POST', '/api/dev/clock', { advanceMs: DAY + 60_000 });
    await expect
      .poll(async () => {
        const s = await api<any>(gv.page, 'GET', `/api/dev/profile/${hv2.id}`);
        return `${s.avatar}|${s.cover}|${s.figure}`;
      }, { timeout: 30_000 })
      .toBe('null|null|null');
  } finally {
    await call(gv.page, 'DELETE', '/api/dev/clock');
  }
  console.log(`[TC-035] stored after 24 h: ${JSON.stringify(await api<any>(gv.page, 'GET', `/api/dev/profile/${hv2.id}`))}`);
});
