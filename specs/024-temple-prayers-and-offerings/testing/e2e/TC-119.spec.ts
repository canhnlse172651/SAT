import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { CUSHIONS, HD, POINTS, closeOpened, evidence, inHall, near, newHv, openPrayer, openTemple, pixelDiff, prayerBox, prayerField, sitOn, tapWorld, temple, toScreen, waitStill, walkTo } from './helpers';

test.afterEach(closeOpened);

const canvas = (page: Page) => page.locator('.temple-stage__host canvas');
const lose = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.temple-stage__host canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    const ext = gl.getExtension('WEBGL_lose_context')!;
    (window as unknown as { __ext: WEBGL_lose_context }).__ext = ext;
    ext.loseContext();
  });
const restore = (page: Page) => page.evaluate(() => (window as unknown as { __ext: WEBGL_lose_context }).__ext.restoreContext());
/** The visible name `name` on `page`, over the floor point p (within 0.5 m). */
async function nameOver(page: Page, name: string, p: { x: number; z: number }) {
  const host = (await page.locator('.temple-stage__host').boundingBox())!;
  const q = await toScreen(page, p);
  const xs = await page.evaluate(
    (n) =>
      [...document.querySelectorAll<HTMLElement>('.temple-name')]
        .filter((e) => e.textContent === n && getComputedStyle(e).visibility === 'visible')
        .map((e) => Number(/translate\(([-\d.]+)px/.exec(e.style.transform)?.[1] ?? NaN)),
    name,
  );
  return xs.length === 1 && Math.abs(host.x + xs[0]! - q.x) <= q.scale * 0.5;
}

test('[024:AC-15.8] [024:NFR-13] TC-119 the 3D lost and back within 3 s: the scene goes on with its state (box, seat, walk), others never notice, no reload of the data', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const page = mot.page;
  const temples: number[] = [];
  const events: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'GET' && /\/api\/temple(\?|$)/.test(r.url())) temples.push(Date.now());
    if (r.method() === 'POST' && /\/api\/client-events/.test(r.url())) events.push(r.postData() ?? '');
  });
  // Học viên Một và Hai (có 3D) ở "Chánh điện"; Một quỳ trên một bồ đoàn
  const id = 13;
  const cushion = CUSHIONS[id]!;
  await openTemple(hai.page);
  await inHall(hai.page);
  const haiAt = { x: POINTS.hallIn.x + 6, z: 5 };
  await walkTo(hai.page, haiAt, 0.4);
  const haiPos = (await waitStill(hai.page)).you!;
  await openTemple(page);
  await inHall(page);
  await sitOn(page, id);
  await page.waitForTimeout(1000);
  const nTemple = temples.length;
  // 1. Một mở "Cầu nguyện", gõ "Bình an" (không gửi)
  await openPrayer(page);
  await prayerField(page).fill('Bình an');
  // 2. Một làm mất hình 3D, chờ 1 giây, trả lại — 3. Hai quan sát liên tục tới 10 giây sau
  let watch = '';
  const watching = (async () => {
    for (let i = 0; i < 52; i++) {
      watch += (await nameOver(hai.page, mot.name, cushion)) ? '1' : '0';
      await hai.page.waitForTimeout(200);
    }
  })();
  await lose(page);
  await page.waitForTimeout(1000);
  const tr = Date.now();
  await restore(page);
  await expect(canvas(page)).toHaveAttribute('data-context', 'restored', { timeout: 2000 });
  await page.waitForTimeout(1500);
  const restoredMs = Date.now() - tr;
  const s2 = {
    error: await page.locator('[data-scene3d="error"]').count(),
    st: await temple(page),
    box: await prayerBox(page).isVisible(),
    text: await prayerField(page).inputValue(),
    bar: (await page.locator('.temple-bar__area').innerText()).trim(),
    haiShown: await nameOver(page, hai.name, haiPos),
  };
  await evidence(page, 'TC-119', 2);
  await watching;
  await evidence(hai.page, 'TC-119', '3-hai');
  // 4. Một đóng hộp ("Hủy" → "Bỏ"), chọn "Lạy Phật"; Hai thấy Một lạy ≤ 500 ms
  await prayerBox(page).getByRole('button', { name: 'Hủy' }).click();
  await page.getByRole('button', { name: 'Bỏ', exact: true }).click();
  await expect(prayerBox(page)).toHaveCount(0);
  const q = await toScreen(hai.page, cushion, 0.6);
  const r = q.scale * 1.4;
  const clip = { x: q.x - r, y: q.y - r * 1.4, width: r * 2, height: r * 2.2 };
  const before = await hai.page.screenshot({ clip });
  const t1 = Date.now();
  const bowBtn = page.getByRole('button', { name: 'Lạy Phật' });
  await bowBtn.click();
  let bow = Infinity;
  while (Date.now() - t1 < 3000) {
    const sh = await hai.page.screenshot({ clip });
    const now = Date.now();
    if ((await pixelDiff(hai.page, before, sh)).diff > 400) {
      bow = now - t1;
      break;
    }
  }
  const poses = new Set<string>();
  while (Date.now() - t1 < 10_000) {
    poses.add((await temple(page)).you!.pose);
    if (Date.now() - t1 > 1500 && (await bowBtn.isEnabled())) break;
    await page.waitForTimeout(150);
  }
  const bowBack = Date.now() - t1;
  // 5. Một chạm một điểm xa trên sàn; ngay khi nhân vật bắt đầu đi làm mất hình 3D, trả lại sau 1 giây
  const far = { x: POINTS.hallIn.x - 7.5, z: 5.5 };
  await tapWorld(page, far);
  await expect.poll(async () => (await temple(page)).you?.pose, { timeout: 5000 }).toBe('run');
  const startWalk = (await temple(page)).you!;
  await lose(page);
  await page.waitForTimeout(1000);
  await restore(page);
  await expect(canvas(page)).toHaveAttribute('data-context', 'restored', { timeout: 2000 });
  await page.waitForTimeout(600);
  const after5 = (await temple(page)).you!;
  const end5 = (await waitStill(page)).you!;
  // 6. Một "Đứng dậy" (already standing after the walk), đi tới giữa điện; lặp bước 2 khi Một đang đứng
  const middle = { x: POINTS.hallIn.x, z: 5.0 };
  await walkTo(page, middle, 0.4);
  const before6 = (await waitStill(page)).you!;
  await lose(page);
  await page.waitForTimeout(1000);
  await restore(page);
  await expect(canvas(page)).toHaveAttribute('data-context', 'restored', { timeout: 2000 });
  await page.waitForTimeout(1500);
  const s6 = { st: await temple(page), error: await page.locator('[data-scene3d="error"]').count() };
  await evidence(page, 'TC-119', 6);
  // 7. Đếm GET /api/temple của Một trong bước 2 – 6 và đọc POST /api/client-events
  const extraTemple = temples.length - nTemple;
  const scene3dErrors = events.filter((e) => e.includes('scene3dError')).length;
  console.log(JSON.stringify({ restoredMs, s2, watch, bow, poses: [...poses], bowBack, startWalk, after5, end5, before6, s6, extraTemple, scene3dErrors }));
  // step 2
  expect.soft(s2.error, 'step 2: no error screen').toBe(0);
  expect.soft(s2.st.area).toBe('hall');
  expect.soft(s2.st.you?.pose, 'step 2: still kneeling').toBe('kneel');
  expect.soft(near(s2.st.you, cushion, 0.15), 'step 2: on the same cushion').toBe(true);
  expect.soft(s2.box, 'step 2: the prayer box still open').toBe(true);
  expect.soft(s2.text).toBe('Bình an');
  expect.soft(s2.bar).toBe('Chánh điện');
  expect.soft(s2.haiShown, "step 2: Hai's chibi at Hai's place").toBe(true);
  // step 3
  expect.soft(watch, 'step 3: Hai always sees Một kneeling on the cushion').toMatch(/^1+$/);
  // step 4
  // a bow on a cushion keeps the hook pose "kneel" (the "pray" pose is the standing bow — TC-038; seated bows: TC-033);
  // the 3 bows are proven by the button (off 4 – 8 s) and by Hai seeing the bow
  expect.soft([...poses].every((p) => p === 'kneel' || p === 'pray'), 'step 4: Một stays on the cushion while bowing').toBe(true);
  expect.soft(bowBack, 'step 4: 3 bows (button back after 4 – 8 s)').toBeGreaterThanOrEqual(4000);
  expect.soft(bowBack).toBeLessThanOrEqual(8500);
  expect.soft(bow, 'step 4: Hai sees the bow ≤ 500 ms').toBeLessThanOrEqual(500);
  // step 5: went on walking, not back to the old place
  expect.soft(Math.hypot(after5.x - startWalk.x, after5.z - startWalk.z), 'step 5: walked on after the restore').toBeGreaterThan(0.5);
  expect.soft(near(end5, far, 0.6), 'step 5: arrived').toBe(true);
  // step 6
  expect.soft(s6.error).toBe(0);
  expect.soft(s6.st.area).toBe('hall');
  expect.soft(s6.st.you?.pose).toBe('stand');
  expect.soft(near(s6.st.you, before6, 0.05), 'step 6: same place').toBe(true);
  // step 7
  expect.soft(extraTemple, 'step 7: no extra GET /api/temple').toBe(0);
  expect.soft(scene3dErrors, 'step 7: no scene3dError event').toBe(0);
});
