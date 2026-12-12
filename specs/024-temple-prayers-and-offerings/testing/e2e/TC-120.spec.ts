import { expect, test } from '@playwright/test';
import { HD, TEMPLE, closeOpened, evidence, inHall, myPrayers, newHv, openMap, tapWorld, temple, templeItem, txs, waitStill } from './helpers';

test.afterEach(closeOpened);

/** Requests to the chunk ≤ 150 ms after the previous one belong to the same try (modulepreload + import()). */
/** The page load of each chunk request (index = chunkAt's): a request right after a reload is a new try. */
const chunkNav: number[] = [];
const triesOf = (at: number[]) => at.filter((t, i) => i === 0 || chunkNav[i] !== chunkNav[i - 1] || t - at[i - 1]! > 150);

const CHUNK = /\/assets\/temple-scene-[^/]*\.js(\?|$)/;

// V26-99; V26-101 (2026-12-08): S32 opens in "Chánh điện".
test('[024:AC-15.9] [024:AC-15.1] [024:NFR-13] TC-120 the 3D part is retried after 0.5 s and 1.5 s; when it still fails the page reloads once per tab session, then the error screen (no reload loop)', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: HD });
  const chunkAt: number[] = [];
  let nav = 0;
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) nav++;
  });
  page.on('request', (r) => {
    if (CHUNK.test(r.url())) {
      chunkAt.push(Date.now());
      chunkNav.push(nav);
    }
  });
  let loads = 0;
  page.on('load', () => loads++);
  // Thiết bị có WebGL; xóa sessionStorage sat.chunkReload
  await page.goto('/hv');
  await page.evaluate(() => sessionStorage.removeItem('sat.chunkReload'));
  const prayers0 = (await myPrayers(page)).length;
  const tx0 = (await txs(page)).length;
  // 1. Route hủy 2 yêu cầu đầu tiên tới chunk rồi cho qua; mở S32 (đường dẫn trực tiếp)
  // one try of the app can show as two requests ≤ 150 ms apart (the failed <link rel="modulepreload"> of the chunk, then
  // the import() of the same URL — run 2026-12-08-1457: gaps 35 – 56 ms): the "2 first requests" are the 2 first tries
  let tryNo = 0;
  let lastReq = -1e9;
  await page.route(CHUNK, (route) => {
    const now = Date.now();
    if (now - lastReq > 150) tryNo++;
    lastReq = now;
    if (tryNo <= 2) return route.abort('failed');
    return route.continue();
  });
  chunkAt.length = 0;
  chunkNav.length = 0;
  const loads1 = loads;
  await page.goto(TEMPLE);
  await page.evaluate(() => {
    (window as unknown as { __marker: number }).__marker = 1;
  });
  // 2. Đọc window.__marker, thời điểm các yêu cầu tới chunk
  await expect.poll(async () => (await temple(page)).you, { timeout: 30_000 }).not.toBeNull();
  await inHall(page);
  await tapWorld(page, { x: 36, z: 5 });
  const walked = (await waitStill(page)).you!;
  const s1 = {
    marker: await page.evaluate(() => (window as unknown as { __marker?: number }).__marker ?? null),
    reloads: loads - loads1 - 1,
    requests: triesOf(chunkAt).length,
    rawRequests: chunkAt.length,
    gaps: triesOf(chunkAt).map((t, i, tr) => t - (tr[i - 1] ?? t)).slice(1),
    error: await page.locator('[data-scene3d="error"]').count(),
    bar: (await page.locator('.temple-bar__area').innerText()).trim(),
    walked,
  };
  await evidence(page, 'TC-120', 1);
  // 3. Route hủy mọi yêu cầu tới chunk; mở S26 rồi mở S32 bằng mục "Chùa" của danh sách tương đương; chờ 6 giây
  await page.unroute(CHUNK);
  await page.route(CHUNK, (route) => route.abort('failed'));
  await openMap(page);
  chunkAt.length = 0;
  chunkNav.length = 0;
  const loads3 = loads;
  await templeItem(page).focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(6000);
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 20_000 });
  // 4. Đọc sat.chunkReload và màn hình
  const s3 = {
    reloads: loads - loads3,
    requests: triesOf(chunkAt).length,
    rawRequests: chunkAt.length,
    mark: await page.evaluate(() => sessionStorage.getItem('sat.chunkReload')),
    url: page.url(),
    prayers: (await myPrayers(page)).length - prayers0,
    txs: (await txs(page)).length - tx0,
  };
  await evidence(page, 'TC-120', 3);
  // 5. Ở cùng thẻ, mở lại S32 (route vẫn hủy)
  chunkAt.length = 0;
  chunkNav.length = 0;
  const loads5 = loads;
  const t5 = Date.now();
  await page.goto(TEMPLE);
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 20_000 });
  const errAt = Date.now() - t5;
  await page.waitForTimeout(3000);
  const s5 = { reloads: loads - loads5 - 1, requests: triesOf(chunkAt).length, rawRequests: chunkAt.length, errAt };
  await evidence(page, 'TC-120', 5);
  console.log(JSON.stringify({ s1, s3, s5 }));
  // steps 1 – 2
  expect.soft(s1.error, 'step 1: no error screen').toBe(0);
  expect.soft(s1.bar).toBe('Chánh điện');
  expect.soft(s1.walked.x, 'step 1: the chibi walks').toBeLessThan(39);
  expect.soft(s1.marker, 'step 2: no page reload (__marker still 1)').toBe(1);
  expect.soft(s1.reloads).toBe(0);
  expect.soft(s1.requests, 'step 2: 3 requests to the chunk').toBe(3);
  expect.soft(s1.gaps[0] ?? 0, '≈ 0.5 s').toBeGreaterThan(300);
  expect.soft(s1.gaps[0] ?? 99_999).toBeLessThan(1100);
  expect.soft(s1.gaps[1] ?? 0, '≈ 1.5 s').toBeGreaterThan(1200);
  expect.soft(s1.gaps[1] ?? 99_999).toBeLessThan(2300);
  // steps 3 – 4
  expect.soft(s3.reloads, 'step 3: the page reloaded exactly once').toBe(1);
  expect.soft(s3.requests, 'step 3: 3 tries, reload, 3 tries').toBe(6);
  expect.soft(s3.mark, 'step 4: sat.chunkReload set').not.toBeNull();
  expect.soft(s3.url.endsWith(TEMPLE), 'step 3: S32 opened again from the start').toBe(true);
  expect.soft(s3.prayers + s3.txs, 'step 4: no new prayer or xu transaction').toBe(0);
  // step 5
  expect.soft(s5.reloads, 'step 5: no second reload').toBe(0);
  expect.soft(s5.requests, 'step 5: the retries, then the error').toBe(3);
});
