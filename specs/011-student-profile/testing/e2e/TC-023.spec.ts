import { expect, test } from '@playwright/test';
import { S02, S09, S10, T11, avatarLook, closeAll, curriculum, deadline, evidence, hvPage, newClass, newGv, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-7.2] [011:AC-7.3] [011:NFR-7] TC-023 default avatars "ĐH" / "A" / "李" with a fixed colour on S10, S02, S09, T11; contrast ≥ 4.5:1; one default cover; alt texts', async ({ browser }) => {
  test.setTimeout(300_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const people = [
    { ...(await student(gv.page, 'Đặng Thu Hà')), initials: 'ĐH' },
    { ...(await student(gv.page, 'An')), initials: 'A' },
    { ...(await student(gv.page, '李明')), initials: '李' },
  ];
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, ...people.map((p) => p.id)], 'TC-023 HSK1-K12', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const looks: Record<string, Record<string, Awaited<ReturnType<typeof avatarLook>>>> = {};
  const covers: string[] = [];
  let score = 9;
  for (const p of [hv1, ...people]) {
    const { page } = await hvPage(browser, p.id);
    await submit(page, k12.id, cur.sets[0]![0]!, score--, 10);
    if (p.id === hv1.id) continue;
    // 1. each HV opens S10
    await page.goto(S10);
    const s10 = page.locator('[data-screen="S10"]');
    await expect(s10.getByRole('img', { name: `Ảnh đại diện của ${p.name}`, exact: true })).toBeVisible();
    await expect(s10.getByRole('img', { name: `Ảnh bìa của ${p.name}`, exact: true })).toBeVisible();
    looks[p.name] = { S10: await avatarLook(page, p.name) };
    covers.push(await s10.locator('.pf-cover__default').evaluate((e) => {
      const s = getComputedStyle(e);
      return `${s.backgroundImage} | ${s.backgroundColor}`;
    }));
    await evidence(page, 'TC-023', `S10-${(p as any).initials}`);
    await page.context().close();
  }
  // 2. hv1: S02 "Thành viên" and S09 of K12
  const a = await hvPage(browser, hv1.id);
  await a.page.goto(S02(k12.id));
  await a.page.getByRole('button', { name: /^Thành viên \(\d+\)/ }).click();
  await expect(a.page.getByRole('heading', { name: /^Thành viên \(\d+\)$/ })).toBeVisible();
  for (const p of people) looks[p.name]!.S02 = await avatarLook(a.page, p.name);
  await evidence(a.page, 'TC-023', 'S02');
  await a.page.goto(S09(k12.id));
  for (const p of people) looks[p.name]!.S09 = await avatarLook(a.page, p.name);
  await evidence(a.page, 'TC-023', 'S09');
  // 3. the GV opens T11
  await gv.page.goto(T11);
  for (const p of people) looks[p.name]!.T11 = await avatarLook(gv.page, p.name);
  await evidence(gv.page, 'TC-023', 'T11');

  console.log(`[TC-023] ${JSON.stringify(looks)}`);
  for (const p of people) {
    const all = Object.entries(looks[p.name]!);
    expect(all.map(([s]) => s)).toEqual(['S10', 'S02', 'S09', 'T11']);
    for (const [screen, l] of all) {
      expect(l.img, `${p.name} on ${screen}: default avatar`).toBe(false);
      expect(l.initials, `${p.name} on ${screen}: initials`).toBe(p.initials);
      expect(l.bg, `${p.name} on ${screen}: same colour as on S10`).toBe(all[0]![1].bg);
      expect(l.contrast, `${p.name} on ${screen}: contrast ≥ 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }
  }
  expect(new Set(covers).size, 'one default cover for every HV').toBe(1);
});
