import { expect, test } from '@playwright/test';
import { S10, S12, closeAll, curriculum, deadline, endClass, evidence, hvPage, newClass, newGv, reopenClass, rowText, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-11.5] TC-036 an ended class stays on S10 / S12 as "Đã kết thúc" with its progress, score and rank; "Đang học" again after reopening', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [2]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-036 HSK1-K12', -1);
  for (const s of cur.sets[0]!) await deadline(gv.page, k12.id, s);
  const { page } = await hvPage(browser, hv1.id);
  const two = await hvPage(browser, hv2.id);
  await submit(page, k12.id, cur.sets[0]![0]!, 8, 10);
  await submit(two.page, k12.id, cur.sets[0]![0]!, 6, 10);
  await submit(two.page, k12.id, cur.sets[0]![1]!, 6, 10);
  const strip = (t: string) => t.replace(/Đang học|Đã kết thúc/g, '').replace(/\s+/g, ' ').trim();
  await page.goto(S10);
  const s10Before = await rowText(page, k12.name);
  await page.goto(S12(hv2.id));
  const s12Before = await rowText(page, k12.name);
  expect(s10Before).toContain('Đang học');
  // 1. the GV ends K12; 2. hv1 opens S10 and S12 of hv2
  await endClass(gv.page, k12.id);
  await page.goto(S10);
  const s10Ended = await rowText(page, k12.name);
  await evidence(page, 'TC-036', 1);
  await page.goto(S12(hv2.id));
  const s12Ended = await rowText(page, k12.name);
  await evidence(page, 'TC-036', 2);
  console.log(`[TC-036] S10 ${s10Before} → ${s10Ended}; S12 ${s12Before} → ${s12Ended}`);
  for (const [t, b] of [[s10Ended, s10Before], [s12Ended, s12Before]] as const) {
    expect(t).toContain('Đã kết thúc');
    expect(t).not.toContain('Đang học');
    expect(t).toMatch(/\d+%/);
    expect(t).toMatch(/điểm/);
    expect(t).toMatch(/Hạng \d+\/\d+/);
    expect(strip(t), 'same progress, score, rank').toBe(strip(b));
  }
  // 3. the GV reopens K12, hv1 reloads
  await reopenClass(gv.page, k12.id);
  await page.reload();
  expect(await rowText(page, k12.name)).toContain('Đang học');
  await page.goto(S10);
  expect(await rowText(page, k12.name)).toContain('Đang học');
  await evidence(page, 'TC-036', 3);
});
