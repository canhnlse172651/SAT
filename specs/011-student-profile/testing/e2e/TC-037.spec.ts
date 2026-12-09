import { expect, test } from '@playwright/test';
import { S02, S09, S10, S12, T11, closeAll, curriculum, deadline, evidence, hvPage, myProfile, newClass, newGv, savePhoto, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-12.1] [011:AC-12.2] TC-037 hv1\'s own avatar beside the name on S09, S02 "Thành viên", S12, S10, T11 and T04 (Học viên, Xếp hạng)', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-037 HSK1-K12', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const one = await hvPage(browser, hv1.id);
  const two = await hvPage(browser, hv2.id);
  await submit(one.page, k12.id, cur.sets[0]![0]!, 9, 10);
  await submit(two.page, k12.id, cur.sets[0]![0]!, 5, 10);
  await one.page.goto('/hv');
  expect((await savePhoto(one.page, 'avatar', '#17becf')).status).toBe(201);
  const url = (await myProfile(one.page)).avatar.url as string;
  const file = /profile-photos\/([^?]+)/.exec(url)![1]!;
  const named = (scope: any) => scope.locator('.avatar[aria-label="Học viên Một"] img').filter({ visible: true }).first();
  const seen: Record<string, string | null> = {};
  const check = async (page: any, screen: string, loc: any) => {
    await expect(loc, `${screen}: hv1's photo`).toBeVisible({ timeout: 15_000 });
    const src = await loc.getAttribute('src');
    seen[screen] = src;
    expect(src, `${screen}: hv1's own photo`).toContain(file);
    await expect.poll(() => loc.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { message: `${screen}: picture loaded` }).toBe(true);
    await evidence(page, 'TC-037', screen);
  };
  // 1. hv2: S09 of K12, S02 "Thành viên", S12 of hv1
  const p2 = two.page;
  await p2.goto(S09(k12.id));
  await check(p2, 'S09', named(p2));
  await p2.goto(S02(k12.id));
  await p2.getByRole('button', { name: /^Thành viên \(\d+\)/ }).click();
  await check(p2, 'S02', named(p2.locator('[data-screen="S02"] ul.hv-list')));
  await p2.goto(S12(hv1.id));
  await check(p2, 'S12', p2.locator('[data-screen="S12"] .pf-av img'));
  // 2. hv1: S10
  await one.page.goto(S10);
  await check(one.page, 'S10', one.page.locator('[data-screen="S10"] .pf-av img'));
  // 3. the GV: T11, T04 tab Học viên, tab Xếp hạng
  const g = gv.page;
  await g.goto(T11);
  await check(g, 'T11', named(g));
  await g.goto(`/gv/lop-hoc/${k12.id}?tab=hoc-vien`);
  await check(g, 'T04-hoc-vien', named(g));
  await g.goto(`/gv/lop-hoc/${k12.id}?tab=xep-hang`);
  await check(g, 'T04-xep-hang', named(g));
  console.log(`[TC-037] ${JSON.stringify(seen)}`);
});
