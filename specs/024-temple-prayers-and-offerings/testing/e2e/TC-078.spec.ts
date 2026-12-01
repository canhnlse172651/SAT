import { type Page, expect, test } from '@playwright/test';
import { COURT, HD, closeOpened, evidence, newHv, openTemple, seesName, tapWorld, temple, toScreen, waitStill } from './helpers';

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

test('[024:AC-11.6] TC-078 one HV in two tabs: the others see one chibi (the latest tab); the older tab shows the line with "Dùng ở đây"', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const a = mot.page;
  // Hai xem (Sân chùa)
  await openTemple(hai.page);
  // Một mở S32 ở thẻ A and walks to the left of the courtyard
  await openTemple(a);
  await tapWorld(a, { x: COURT.x0 + 3, z: 2 });
  await waitStill(a);
  await expect.poll(() => seesName(hai.page, mot.name), { timeout: 10_000 }).toBe(true);
  const posA = (await temple(a)).you!;
  await evidence(hai.page, 'TC-078', 'hai-0');
  // 1. Một mở S32 ở thẻ B and walks to the right of the courtyard
  const b = await mot.ctx.newPage();
  await openTemple(b);
  await tapWorld(b, { x: COURT.x1 - 3, z: 2 });
  await waitStill(b);
  const posB = (await temple(b)).you!;
  // what Hai sees, every 250 ms for 8 s after tab B arrived (the rule holds the whole time, not once)
  const watch1: number[] = [];
  for (let i = 0; i < 32; i++) {
    watch1.push((await namesOf(hai.page, mot.name)).length);
    await hai.page.waitForTimeout(250);
  }
  const step1 = {
    watch1: watch1.join(''),
    haiNames: await namesOf(hai.page, mot.name),
    atB: (await toScreen(hai.page, posB)).x,
    atA: (await toScreen(hai.page, posA)).x,
    aLine: await a.getByText(ELSEWHERE, { exact: true }).isVisible(),
    aUseHere: await a.getByRole('button', { name: 'Dùng ở đây' }).isVisible(),
    bLine: await b.getByText(ELSEWHERE, { exact: true }).isVisible(),
  };
  await evidence(hai.page, 'TC-078', 'hai-1');
  await evidence(a, 'TC-078', 'A-1');
  await evidence(b, 'TC-078', 'B-1');
  // 2. Thẻ A chọn "Dùng ở đây", then walks to the middle front of the courtyard
  await a.bringToFront();
  await a.getByRole('button', { name: 'Dùng ở đây' }).click();
  await expect(a.getByText(ELSEWHERE, { exact: true })).toHaveCount(0);
  // A and B, every 250 ms for 8 s after "Dùng ở đây"
  const watch2: string[] = [];
  for (let i = 0; i < 32; i++) {
    watch2.push(`${(await a.locator('.temple-elsewhere').count()) ? 'A' : '-'}${(await b.locator('.temple-elsewhere').count()) ? 'B' : '-'}`);
    await a.waitForTimeout(250);
  }
  await tapWorld(a, { x: -2, z: 5.5 });
  await waitStill(a);
  await hai.page.waitForTimeout(1000);
  const posA2 = (await temple(a)).you!;
  const step2 = {
    watch2: watch2.join(' '),
    haiNames: await namesOf(hai.page, mot.name),
    atA: (await toScreen(hai.page, posA2)).x,
    aLine: await a.getByText(ELSEWHERE, { exact: true }).isVisible(),
    bLine: await b.getByText(ELSEWHERE, { exact: true }).isVisible(),
    bUseHere: await b.getByRole('button', { name: 'Dùng ở đây' }).isVisible(),
  };
  await evidence(hai.page, 'TC-078', 'hai-2');
  await evidence(a, 'TC-078', 'A-2');
  await evidence(b, 'TC-078', 'B-2');
  console.log(JSON.stringify({ step1, step2 }));
  // step 1: one chibi of Một on Hai's S32, where tab B is; tab A shows the line + "Dùng ở đây"
  expect(step1.watch1, 'Hai sees exactly one chibi of Một all the time (8 s)').toBe('1'.repeat(32));
  expect(step1.haiNames).toHaveLength(1);
  expect(Math.abs(step1.haiNames[0]! - step1.atB)).toBeLessThan(20);
  expect(step1.aLine).toBe(true);
  expect(step1.aUseHere).toBe(true);
  expect(step1.bLine).toBe(false);
  // step 2: tab A is used again (one chibi, where A is), tab B shows the line
  expect(step2.watch2, 'after "Dùng ở đây": tab B shows the line, tab A does not (8 s)').toBe(Array(32).fill('-B').join(' '));
  expect(step2.haiNames).toHaveLength(1);
  expect(Math.abs(step2.haiNames[0]! - step2.atA)).toBeLessThan(20);
  expect(step2.aLine).toBe(false);
  expect(step2.bLine).toBe(true);
  expect(step2.bUseHere).toBe(true);
});
