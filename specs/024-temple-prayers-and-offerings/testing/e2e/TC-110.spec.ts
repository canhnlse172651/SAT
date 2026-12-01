import { expect, test } from '@playwright/test';
import { DESKTOP, HD, PHONE, closeOpened, dragMapTo, evidence, judged, newHv, openMap, openTemple, village } from './helpers';

test.afterEach(closeOpened);

const MODEL = /\.(glb|gltf|obj|fbx)(\?|$)/i;

test('[024:AC-4.7] [024:AC-2.1] TC-110 DPR 2: S32 drawn at pixel ratio 2 (or the NFR cap), smooth edges, soft shadows; its gate and hall facade like on S26; no 3D model file loaded', async ({ browser }) => {
  test.setTimeout(240_000);
  const files: string[] = [];
  // Thiết bị có 3D, DPR 2 — at 1280 × 720 (as the other S32 cases) and at a phone size
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  page.on('request', (r) => files.push(r.url()));
  // 1. Mở S32, đọc kích thước canvas so với kích thước hiển thị
  await openTemple(page);
  await page.waitForTimeout(1500);
  const ratio = async (p: import('@playwright/test').Page) =>
    p.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>('.temple-stage__host canvas')!;
      const r = c.getBoundingClientRect();
      return { canvas: [c.width, c.height], shown: [r.width, r.height], ratio: c.width / r.width, dpr: window.devicePixelRatio };
    });
  const hd = await ratio(page);
  // the NFR cap: min(DPR, 2, √(2 400 000 / (shown area)))
  const cap = Math.min(2, Math.sqrt(2_400_000 / (hd.shown[0]! * hd.shown[1]!)));
  // 2. Chụp ảnh "Sân chùa"
  await evidence(page, 'TC-110', 'S32-court');
  const phone = await newHv(browser, { viewport: PHONE, deviceScaleFactor: 2 });
  phone.page.on('request', (r) => files.push(r.url()));
  await openTemple(phone.page);
  await phone.page.waitForTimeout(1000);
  const ph = await ratio(phone.page);
  await evidence(phone.page, 'TC-110', 'S32-court-phone');
  // 3. Mở S26, đi tới chùa, chụp ảnh cổng và chánh điện
  const map = await newHv(browser, { viewport: DESKTOP, deviceScaleFactor: 2 });
  map.page.on('request', (r) => files.push(r.url()));
  await openMap(map.page);
  await map.page.getByRole('button', { name: 'Chỉ đường' }).click();
  await map.page.getByRole('menuitem', { name: 'Chùa' }).click();
  await expect.poll(async () => (await village(map.page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(map.page)).player.walking, { timeout: 40_000 }).toBe(false);
  const zin = map.page.getByRole('button', { name: 'Phóng to' });
  for (let i = 0; i < 10 && (await zin.isEnabled()); i++) {
    await zin.click();
    await map.page.waitForTimeout(250);
  }
  await map.page.waitForTimeout(800);
  const at = (k: 'gate' | 'hall') => async (): Promise<[number, number]> => {
    const p = (await village(map.page)).parts.temple;
    return [p[k][0], p[k][1]];
  };
  await dragMapTo(map.page, at('gate'));
  await evidence(map.page, 'TC-110', 'S26-gate');
  await dragMapTo(map.page, at('hall'));
  await evidence(map.page, 'TC-110', 'S26-hall');
  // 4. Xem danh sách tệp tải về
  const models = files.filter((u) => MODEL.test(u));
  console.log(JSON.stringify({ hd, cap, ph, requests: files.length, models }));
  expect(hd.ratio).toBeCloseTo(Math.min(hd.dpr, cap), 1);
  expect(ph.ratio).toBeCloseTo(2, 1);
  expect(models).toEqual([]);
  // QA run 2026-12-01-0429, screenshots TC-110-S32-court(-phone), -S26-gate, -S26-hall (DPR 2)
  judged('TC-110', {
    'S32: smooth (antialiased) edges and soft shadows': true,
    'S32 gate like the S26 gate: three bays, 4 red columns, high middle roof + two lower side roofs, gold plaque': true,
    'S32 hall facade like the S26 hall: same columns and two-tier roof': true,
    'S32 hall facade like the S26 hall: double stone stair with white balustrades, red railings': true,
    // S32 shows the top of a round red door with gold studs under the eaves; on S26 (zoom 100 %, DPR 2) no round door is visible
    'S32 hall facade like the S26 hall: the round door': false,
    // neither S32 nor S26 shows the grey brick wall with round windows (hidden under the eaves at both views)
    'S32 hall facade like the S26 hall: round windows': false,
  });
});
