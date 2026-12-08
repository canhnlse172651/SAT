/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, blockChunk, closeExtra, closeOpened, error3d, evidence, expectError3d, navigations, newHv, quietMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.11] TC-112 a stale 3D chunk after a release: the page reloads itself once per tab session, then the error screen', async ({ browser }) => {
  test.setTimeout(240_000);
  // 1. the first 3 loads of city-scene fail, the 4th succeeds
  {
    const { ctx, page } = await newHv(browser, { viewport: PHONE });
    await quietMap(page);
    const loads = await blockChunk(page, 'city-scene', 3);
    const navs = navigations(page);
    await page.goto('/giai-tri');
    await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 }).toBe('3d');
    await page.waitForTimeout(1000);
    console.log(`[TC-112] step 1: loads ${JSON.stringify(loads.map((l) => [l.t, l.blocked]))}; document loads ${navs.length}; url ${page.url()}`);
    expect(loads.length).toBe(4);
    expect(navs.length, 'the first load + exactly one reload').toBe(2);
    expect(page.url()).toMatch(/\/giai-tri$/);
    await expect(error3d(page)).toHaveCount(0);
    await evidence(page, 'TC-112', 1);
    await ctx.close();
  }
  // 2. a new tab: every load fails
  const { page } = await newHv(browser, { viewport: PHONE });
  await quietMap(page);
  const loads = await blockChunk(page, 'city-scene', Infinity);
  const navs = navigations(page);
  await page.goto('/giai-tri');
  await expectError3d(page, 30_000);
  const atError = loads.length;
  await page.waitForTimeout(15_000);
  console.log(`[TC-112] step 2: loads ${JSON.stringify(loads.map((l) => l.t))}; at the error ${atError}; document loads ${navs.length}`);
  expect(atError).toBe(6);
  expect(loads.length, 'no further loads within 15 s').toBe(6);
  expect(navs.length, 'the first load + exactly one reload').toBe(2);
  await evidence(page, 'TC-112', 2);
  // 3. same tab: "Về trang chủ", then "Giải trí" again → no reload any more, 3 failures, the error screen
  await error3d(page).getByRole('button', { name: 'Về trang chủ' }).click();
  await expect(page).toHaveURL(/\/hv$/);
  const before = loads.length;
  const navBefore = navs.length;
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await expectError3d(page, 30_000);
  await page.waitForTimeout(4000);
  console.log(`[TC-112] step 3: new loads ${loads.length - before}; new document loads ${navs.length - navBefore}`);
  expect(navs.length - navBefore, 'no reload').toBe(0);
  expect(loads.length - before, '3 failures').toBe(3);
  await evidence(page, 'TC-112', 3);
});
