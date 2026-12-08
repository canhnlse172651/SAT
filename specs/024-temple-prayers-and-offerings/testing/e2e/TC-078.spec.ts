import { type Page, expect, test } from '@playwright/test';
import { CUSHIONS, HD, POINTS, closeOpened, evidence, inHall, near, newHv, openTemple, sitOn, temple, toScreen, waitStill, walkTo } from './helpers';

test.afterEach(closeOpened);

const ELSEWHERE = 'Bạn đang ở chùa trên một thẻ hoặc thiết bị khác.';

/** The visible floating names `name` on Hai's S32 and the floor x (page px) under each. */
async function namesOf(page: Page, name: string) {
  const host = (await page.locator('.temple-stage__host').boundingBox())!;
  const xs = await page.evaluate(
    (n) =>
      [...document.querySelectorAll<HTMLElement>('.temple-name')]
        .filter((e) => e.textContent === n && getComputedStyle(e).visibility === 'visible')
        .map((e) => Number(/translate\(([-\d.]+)px/.exec(e.style.transform)?.[1] ?? NaN)),
    name,
  );
  return xs.map((x) => x + host.x);
}
/** Hai's view of Một every 250 ms for `ms`: the number of visible names of Một per sample. */
async function watch(page: Page, name: string, ms: number) {
  const out: number[] = [];
  for (let i = 0; i < ms / 250; i++) {
    out.push((await namesOf(page, name)).length);
    await page.waitForTimeout(250);
  }
  return out.join('');
}

// V26-101 (2026-12-08): the latest place starts just inside the hall's door (no gate / courtyard any more).
test('[024:AC-11.6] TC-078 one HV in two tabs: the others always see one chibi (the latest tab, just inside the hall door); the older tab shows the line with "Dùng ở đây"', async ({ browser }) => {
  test.setTimeout(300_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const a = mot.page;
  // Hai mở S32 xem
  await openTemple(hai.page);
  await inHall(hai.page);
  // Một mở S32 ở thẻ A và đi tới góc chánh điện xa cửa (gần bàn thờ)
  await openTemple(a);
  await inHall(a);
  const corner = { x: POINTS.hallIn.x - 7, z: -2.5 };
  await walkTo(a, corner);
  await waitStill(a);
  await expect.poll(async () => (await namesOf(hai.page, mot.name)).length, { timeout: 10_000 }).toBe(1);
  const posA = (await temple(a)).you!;
  expect(Math.abs((await namesOf(hai.page, mot.name))[0]! - (await toScreen(hai.page, posA)).x)).toBeLessThan(25);
  await evidence(hai.page, 'TC-078', 'hai-0');
  // 1. Một mở S32 ở thẻ B; Hai quan sát liên tục 10 giây
  const b = await mot.ctx.newPage();
  const w1 = watch(hai.page, mot.name, 10_000);
  await openTemple(b);
  const watch1 = await w1;
  const posB = (await temple(b)).you!;
  const step1 = {
    watch1,
    posB,
    haiNames: await namesOf(hai.page, mot.name),
    atB: (await toScreen(hai.page, POINTS.hallIn)).x,
    aLine: await a.getByText(ELSEWHERE, { exact: true }).isVisible(),
    aUseHere: await a.getByRole('button', { name: 'Dùng ở đây' }).isVisible(),
    bLine: await b.getByText(ELSEWHERE, { exact: true }).isVisible(),
  };
  await evidence(hai.page, 'TC-078', 'hai-1');
  await evidence(a, 'TC-078', 'A-1');
  await evidence(b, 'TC-078', 'B-1');
  // 2. Thẻ A chọn "Dùng ở đây"
  await a.bringToFront();
  const w2 = watch(hai.page, mot.name, 8000);
  await a.getByRole('button', { name: 'Dùng ở đây' }).click();
  await expect(a.getByText(ELSEWHERE, { exact: true })).toHaveCount(0);
  const watch2 = await w2;
  const posA2 = (await temple(a)).you!;
  const step2 = {
    watch2,
    posA2,
    haiNames: await namesOf(hai.page, mot.name),
    atDoor: (await toScreen(hai.page, POINTS.hallIn)).x,
    aLine: await a.getByText(ELSEWHERE, { exact: true }).isVisible(),
    bLine: await b.getByText(ELSEWHERE, { exact: true }).isVisible(),
    bUseHere: await b.getByRole('button', { name: 'Dùng ở đây' }).isVisible(),
  };
  await evidence(hai.page, 'TC-078', 'hai-2');
  await evidence(a, 'TC-078', 'A-2');
  await evidence(b, 'TC-078', 'B-2');
  // 3. Một (thẻ A) ngồi một bồ đoàn; Một chọn "Dùng ở đây" ở thẻ B
  const id = 14;
  await sitOn(a, id);
  await expect.poll(async () => Math.abs(((await namesOf(hai.page, mot.name))[0] ?? -999) - (await toScreen(hai.page, CUSHIONS[id]!)).x), { timeout: 5000 }).toBeLessThan(25);
  await b.bringToFront();
  const w3 = watch(hai.page, mot.name, 6000);
  await b.getByRole('button', { name: 'Dùng ở đây' }).click();
  await expect(b.getByText(ELSEWHERE, { exact: true })).toHaveCount(0);
  const watch3 = await w3;
  await hai.page.waitForTimeout(1000);
  const posB3 = (await temple(b)).you!;
  const step3 = {
    watch3,
    posB3,
    haiNames: await namesOf(hai.page, mot.name),
    atDoor: (await toScreen(hai.page, POINTS.hallIn)).x,
    aLine: await a.getByText(ELSEWHERE, { exact: true }).isVisible(),
  };
  await evidence(hai.page, 'TC-078', 'hai-3');
  // the cushion Một sat on in tab A is free again: Hai can sit on it
  await sitOn(hai.page, id);
  const haiSeat = await temple(hai.page);
  await evidence(hai.page, 'TC-078', 'hai-4');
  console.log(JSON.stringify({ posA, step1, step2, step3, haiSeat }));
  // step 1: always exactly one chibi of Một; it moves to tab B's place just inside the door; tab A shows the line + "Dùng ở đây"
  expect.soft(step1.watch1, 'step 1: Hai sees exactly one chibi of Một all the time (10 s)').toBe('1'.repeat(40));
  expect.soft(near(step1.posB, POINTS.hallIn, 0.6), 'tab B starts just inside the hall door').toBe(true);
  expect.soft(step1.haiNames).toHaveLength(1);
  expect.soft(Math.abs((step1.haiNames[0] ?? -999) - step1.atB), 'Một is shown where tab B is').toBeLessThan(25);
  expect.soft(step1.aLine).toBe(true);
  expect.soft(step1.aUseHere).toBe(true);
  expect.soft(step1.bLine).toBe(false);
  // step 2: tab A used again, starting just inside the door; tab B shows the line; still one chibi
  expect.soft(step2.watch2, 'step 2: Hai sees exactly one chibi of Một all the time').toBe('1'.repeat(32));
  expect.soft(near(step2.posA2, POINTS.hallIn, 0.6), 'tab A starts again just inside the hall door').toBe(true);
  expect.soft(step2.haiNames).toHaveLength(1);
  expect.soft(Math.abs((step2.haiNames[0] ?? -999) - step2.atDoor)).toBeLessThan(25);
  expect.soft(step2.aLine).toBe(false);
  expect.soft(step2.bLine).toBe(true);
  expect.soft(step2.bUseHere).toBe(true);
  // step 3: the cushion is free again, Một is just inside the door as tab B
  expect.soft(step3.watch3, 'step 3: Hai sees exactly one chibi of Một all the time').toBe('1'.repeat(24));
  expect.soft(near(step3.posB3, POINTS.hallIn, 0.6), 'tab B: just inside the hall door').toBe(true);
  expect.soft(step3.haiNames).toHaveLength(1);
  expect.soft(Math.abs((step3.haiNames[0] ?? -999) - step3.atDoor)).toBeLessThan(25);
  expect.soft(step3.aLine).toBe(true);
  expect(haiSeat.you?.pose).toBe('kneel');
});
