import { expect, test } from '@playwright/test';
import { HD, MAP, TEMPLE, closeOpened, evidence, inHall, myPrayers, newHv, openPrayer, openTemple, prayerBox, prayerField, seesName, sitOn } from './helpers';

test.afterEach(closeOpened);

const CHUNK = /\/assets\/temple-scene-[^/]*\.js(\?|$)/;
const BODY = 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.';

// V26-96, V26-99; V26-101 (2026-12-08): S32 opens in the hall (no "vào chánh điện" step).
test('[024:AC-15.1] [024:AC-15.8] [024:NFR-13] TC-117 the 3D part cannot load (retries, one reload) → "Không tải được hình 3D"; the 3D lost for good → the error after 3 s, the HV leaves the hall for the others', async ({ browser }) => {
  test.setTimeout(240_000);
  // Học viên Hai (có 3D) ở "Chánh điện" xem
  const hai = await newHv(browser, { viewport: HD });
  await openTemple(hai.page);
  await inHall(hai.page);
  const mot = await newHv(browser, { viewport: HD });
  const page = mot.page;
  // 1. Chặn hẳn tệp phần hình 3D của S32, xóa sat.chunkReload, Một mở S32; đếm yêu cầu tới chunk và số lần tải lại trang
  const chunkAt: number[] = [];
  /** The page load each chunk request belongs to (a request right after the reload is a new try). */
  const chunkNav: number[] = [];
  let nav = 0;
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) nav++;
  });
  let block = true;
  await page.route(CHUNK, (route) => (block ? route.abort('failed') : route.continue()));
  page.on('request', (r) => {
    if (CHUNK.test(r.url())) {
      chunkAt.push(Date.now());
      chunkNav.push(nav);
    }
  });
  await page.goto('/hv');
  await page.evaluate(() => sessionStorage.removeItem('sat.chunkReload'));
  let loads = 0;
  page.on('load', () => loads++);
  await page.goto(TEMPLE);
  const t0 = Date.now();
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(3000);
  const reloads = loads - 1;
  const mark = await page.evaluate(() => sessionStorage.getItem('sat.chunkReload'));
  // one try of the app can show as two requests ≤ 150 ms apart (the failed <link rel="modulepreload"> of the chunk, then the
  // import() of the same URL — run 2026-12-08-1457: gaps 35 ms / 56 ms) of the same page load: those count as one try
  const tries = chunkAt.filter((t, i) => i === 0 || chunkNav[i] !== chunkNav[i - 1] || t - chunkAt[i - 1]! > 150);
  const gaps = tries.slice(1).map((t, i) => t - tries[i]!);
  await expect(page.getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Chùa · 寺庙 sìmiào' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeFocused();
  await expect(page.getByText(BODY, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
  await expect(page.locator('.temple-stage__host canvas')).toHaveCount(0);
  await expect(page.getByRole('img', { name: /Chùa nhìn từ ngoài|Chánh điện: tượng Phật/ })).toHaveCount(0);
  await evidence(page, 'TC-117', 1);
  const step1 = { requests: tries.length, rawRequests: chunkAt.length, gaps, reloads, mark: mark !== null, ms: Date.now() - t0 };
  // 2. Bỏ chặn, Một mở lại S32, ngồi một bồ đoàn, mở "Cầu nguyện" và gõ "Thử mất hình"
  block = false;
  await page.goto(TEMPLE);
  await openTemple(page);
  await inHall(page);
  const id = 16;
  await sitOn(page, id);
  await expect.poll(() => seesName(hai.page, mot.name), { timeout: 10_000 }).toBe(true);
  await openPrayer(page);
  await prayerField(page).fill('Thử mất hình');
  // 3. Làm mất hình 3D và không trả lại; quan sát lúc 2 giây và lúc 4 giây
  await page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.temple-stage__host canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    gl.getExtension('WEBGL_lose_context')!.loseContext();
  });
  const tl = Date.now();
  await page.waitForTimeout(2000);
  const at2 = {
    error: await page.locator('[data-scene3d="error"]').count(),
    box: await prayerBox(page).isVisible(),
    text: (await prayerField(page).count()) ? await prayerField(page).inputValue() : null,
  };
  await evidence(page, 'TC-117', '3-2s');
  await page.waitForTimeout(2000);
  const at4 = {
    error: await page.locator('[data-scene3d="error"]').isVisible(),
    box: await prayerBox(page).count(),
    buttons: await page.getByRole('button', { name: /^(Lạy Phật|Cầu nguyện|Cúng dường)$/ }).count(),
  };
  await evidence(page, 'TC-117', '3-4s');
  // trong ≤ 10 giây nhân vật của Một biến khỏi S32 của Hai
  let goneAt = Infinity;
  while (Date.now() - tl < 14_000) {
    if (!(await seesName(hai.page, mot.name))) {
      goneAt = Date.now() - tl;
      break;
    }
    await hai.page.waitForTimeout(200);
  }
  await evidence(hai.page, 'TC-117', '3-hai');
  // … và bồ đoàn trống lại: Hai ngồi được
  await sitOn(hai.page, id);
  const haiSat = true;
  // 4. Một chọn "Quay lại"
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.locator('[data-screen="S26"]')).toBeVisible();
  // 5. GET /api/temple/prayers
  const prayers = await myPrayers(page);
  console.log(JSON.stringify({ step1, at2, at4, goneAt, haiSat, prayers: prayers.length }));
  expect.soft(step1.requests, 'step 1: chunk tried 3 times, the page reloaded once, then 3 times again').toBe(6);
  expect.soft(step1.gaps[0] ?? 0, 'step 1: 2nd try ≈ 0.5 s after the 1st').toBeGreaterThan(300);
  expect.soft(step1.gaps[0] ?? 99_999).toBeLessThan(1100);
  expect.soft(step1.gaps[1] ?? 0, 'step 1: 3rd try ≈ 1.5 s after the 2nd').toBeGreaterThan(1200);
  expect.soft(step1.gaps[1] ?? 99_999).toBeLessThan(2300);
  expect.soft(step1.reloads, 'step 1: exactly one reload').toBe(1);
  expect.soft(step1.mark).toBe(true);
  expect.soft(at2.error, '2 s: no error screen yet').toBe(0);
  expect.soft(at2.box, '2 s: the prayer box still open').toBe(true);
  expect.soft(at2.text).toBe('Thử mất hình');
  expect.soft(at4.error, 'after 3 s: "Không tải được hình 3D"').toBe(true);
  expect.soft(at4.box, 'after 3 s: the prayer box closed').toBe(0);
  expect.soft(at4.buttons, 'after 3 s: no "Lạy Phật", "Cầu nguyện", "Cúng dường"').toBe(0);
  expect.soft(goneAt, "Một leaves Hai's S32 ≤ 10 s").toBeLessThanOrEqual(10_000);
  expect.soft(prayers.some((p) => p.text === 'Thử mất hình'), 'step 5: no prayer "Thử mất hình"').toBe(false);
});
