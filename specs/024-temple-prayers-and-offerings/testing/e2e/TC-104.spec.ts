import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { HD, POINTS, closeOpened, evidence, inHall, near, newHv, openTemple, pixelDiff, sitOn, tapWorld, temple, toScreen, waitStill } from './helpers';

test.afterEach(closeOpened);

const quality = async (page: Page) => Number(await page.locator('.temple-stage__host').getAttribute('data-quality'));

/** Pixels changed in 2 s around the altar (incense smoke, candles) and the hall's lanterns. */
async function decorMotion(page: Page, tag: string) {
  const vp = page.viewportSize()!;
  const q = await toScreen(page, POINTS.altar, 1.2);
  const c = { x: Math.max(0, q.x - 330), y: Math.max(0, q.y - 170), width: Math.min(660, vp.width - Math.max(0, q.x - 330)), height: 340 };
  const a = await page.screenshot({ clip: c });
  await page.waitForTimeout(2000);
  const b = await page.screenshot({ clip: c });
  await evidence(page, 'TC-104', `${tag}-a`, c);
  return (await pixelDiff(page, a, b, 16)).diff;
}

// V26-99: the low-FPS "still" mode is replaced by adaptive quality (AC-15.7); V26-101 / V26-102: pictures in the hall,
// the bamboo always still (no AC-15.5 behaviour left).
test('[024:AC-15.7] [024:AC-15.5] TC-104 a slow device lowers the picture quality, not the motion: decorations, walks and bows keep moving; quality rises again when smooth', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  // Học viên Hai (có 3D, không giả lập) cũng ở "Chánh điện"
  await openTemple(hai.page);
  await inHall(hai.page);
  // Giả lập máy chậm: window.__templeFps = 10
  await mot.ctx.addInitScript(() => {
    (window as unknown as { __templeFps: number }).__templeFps = 10;
  });
  const page = mot.page;
  // 1. Một mở S32, chờ 6 giây, đọc data-quality
  await openTemple(page);
  await inHall(page);
  await page.waitForTimeout(6000);
  const q1 = await quality(page);
  const alerts = await page.getByRole('alert').allInnerTexts();
  const errorScreen = await page.locator('[data-scene3d="error"]').count();
  const body = await page.locator('body').innerText();
  await evidence(page, 'TC-104', 1);
  // 2. Hai ảnh "Chánh điện" cách 2 giây (khói hương, đèn lồng, ngọn nến)
  const decor = await decorMotion(page, '2');
  // 3. Chạm một điểm xa trên sàn chánh điện, đọc data-you giữa đường
  const far = { x: POINTS.hallIn.x - 7.5, z: -2.4 };
  const start = (await temple(page)).you!;
  await tapWorld(page, far);
  const mid: { x: number; z: number; pose: string }[] = [];
  for (let i = 0; i < 40; i++) {
    const y = (await temple(page)).you!;
    if (y.pose === 'run' && !near(y, start, 0.3) && !near(y, far, 0.3)) mid.push(y);
    if (near(y, far, 0.3) && y.pose !== 'run') break;
    await page.waitForTimeout(150);
  }
  const arrived = await waitStill(page);
  // 4. Ngồi một bồ đoàn, "Lạy Phật", đọc data-you trong lúc lạy
  await sitOn(page, 12);
  const bow = page.getByRole('button', { name: 'Lạy Phật' });
  const t0 = Date.now();
  await bow.click();
  let prayFrom: number | null = null;
  let prayTo: number | null = null;
  let offSeen = false;
  let backAt: number | null = null;
  while (Date.now() - t0 < 12_000) {
    const p = (await temple(page)).you!.pose;
    const t = Date.now() - t0;
    if (p === 'pray') {
      prayFrom ??= t;
      prayTo = t;
    }
    if (!(await bow.isEnabled())) offSeen = true;
    else if (offSeen && backAt === null) backAt = t;
    if (backAt !== null && p !== 'pray') break;
    await page.waitForTimeout(100);
  }
  const prayMs = prayFrom !== null && prayTo !== null ? prayTo - prayFrom : 0;
  // 5. Hai đi tới một điểm khác trong chánh điện; Một quan sát nhân vật của Hai
  const xs = new Set<string>();
  const watching = (async () => {
    for (let i = 0; i < 40; i++) {
      const tr = await page.evaluate((n) => [...document.querySelectorAll<HTMLElement>('.temple-name')].find((e) => e.textContent === n)?.style.transform ?? '', hai.name);
      if (tr) xs.add(tr);
      await page.waitForTimeout(120);
    }
  })();
  await tapWorld(hai.page, { x: POINTS.hallIn.x + 7.5, z: 5.5 });
  await watching;
  // 6. Bỏ giả lập, chờ 15 giây, đọc data-quality
  await page.evaluate(() => {
    (window as unknown as { __templeFps: number }).__templeFps = 0;
  });
  // diagnostic only (QA 2026-12-08-2359): the browser's own frame intervals during the 15 s, to tell a slow machine from
  // a quality that never rises
  const raf = await page.evaluate(
    () =>
      new Promise<{ frames: number; medianMs: number; under20: number }>((resolve) => {
        const gaps: number[] = [];
        let last = performance.now();
        const end = last + 15_000;
        const tick = (now: number) => {
          gaps.push(now - last);
          last = now;
          if (now < end) requestAnimationFrame(tick);
          else {
            const s = [...gaps].sort((a, b) => a - b);
            resolve({ frames: gaps.length, medianMs: Math.round((s[Math.floor(s.length / 2)] ?? 0) * 10) / 10, under20: Math.round((gaps.filter((g) => g < 20).length / gaps.length) * 100) });
          }
        };
        requestAnimationFrame(tick);
      }),
  );
  const q6 = await quality(page);
  await evidence(page, 'TC-104', 6);
  console.log(JSON.stringify({ raf }));
  console.log(JSON.stringify({ q1, q6, alerts, errorScreen, decor, mid: mid.length, midSample: mid[Math.floor(mid.length / 2)], arrived: arrived.you, prayMs, offSeen, backAt, haiPositions: xs.size }));
  expect.soft(q1, 'step 1: quality lowered').toBeGreaterThan(0);
  expect.soft(alerts, 'step 1: no notice').toEqual([]);
  expect.soft(errorScreen, 'step 1: no "Không tải được hình 3D"').toBe(0);
  expect.soft(body).not.toMatch(/không tải được|chậm/i);
  expect.soft(decor, 'step 2: smoke / lanterns / candles keep moving').toBeGreaterThan(30);
  expect.soft(mid.length, 'step 3: "run" at positions on the way (a walk, no jump)').toBeGreaterThanOrEqual(2);
  expect.soft(near(arrived.you, far, 0.6), 'step 3: arrived').toBe(true);
  // data-you is refreshed at most every 250 ms (QA hook) and sampled every ~100 ms: the first-to-last "pray" sample span
  // under-reads the pose by up to ~0.5 s, so the 4 – 8 s rule is read on the button (precise) and the pose span ≥ 3.5 s
  expect.soft(prayMs, 'step 4: "pray" lasts 4 – 8 s (pose samples)').toBeGreaterThanOrEqual(3500);
  expect.soft(prayMs).toBeLessThanOrEqual(8000);
  expect.soft(backAt ?? 0, 'step 4: "Lạy Phật" back after 4 – 8 s').toBeGreaterThanOrEqual(4000);
  expect.soft(backAt ?? 99_999).toBeLessThanOrEqual(8000);
  expect.soft(offSeen && backAt !== null, 'step 4: "Lạy Phật" off during the bow, then on').toBe(true);
  expect.soft(xs.size, "step 5: Hai's chibi walks through positions on the way").toBeGreaterThanOrEqual(4);
  expect.soft(q6, 'step 6: quality rose again').toBeLessThan(q1);
});
