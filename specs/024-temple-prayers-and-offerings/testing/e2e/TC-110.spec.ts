import { expect, test } from '@playwright/test';
import { HD, closeOpened, dragMapTo, evidence, inHall, judged, newHv, openMap, openTemple, village } from './helpers';

test.afterEach(closeOpened);

const MODEL = /\.(glb|gltf|obj|fbx)(\?|$)/i;

// V26-101 (2026-12-08): S32 has no gate / facade any more — S32 is pictured in the hall only, S26's gate and hall facade
// against the table "Diện mạo chùa trên bản đồ" #2, #5 (AC-4.7 amended; no S32 / S26 comparison).
test('[024:AC-4.7] [024:AC-2.1] [024:AC-5.1] TC-110 DPR 2: S32 drawn at pixel ratio 2 (or the cap) at the best quality, smooth, soft shadows; S26 gate and hall facade; no 3D model file loaded', async ({ browser }) => {
  test.setTimeout(240_000);
  const files: string[] = [];
  // Thiết bị có 3D, cửa sổ 1280 × 720, DPR 2
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  page.on('request', (r) => files.push(r.url()));
  // 1. Mở S32, đọc kích thước canvas so với kích thước hiển thị
  await openTemple(page);
  await inHall(page);
  await page.waitForTimeout(2500);
  const hd = await page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.temple-stage__host canvas')!;
    const r = c.getBoundingClientRect();
    const q = document.querySelector('.temple-stage__host')?.getAttribute('data-quality');
    return { canvas: [c.width, c.height], shown: [r.width, r.height], ratio: c.width / r.width, dpr: window.devicePixelRatio, quality: Number(q) };
  });
  // the cap: min(DPR, 2, √(2 400 000 / (shown area)))
  const cap = Math.min(hd.dpr, 2, Math.max(1, Math.sqrt(2_400_000 / (hd.shown[0]! * hd.shown[1]!))));
  // 2. Chụp ảnh "Chánh điện" lúc mở
  await evidence(page, 'TC-110', 'S32-hall');
  // 3. Mở S26 ở cùng cửa sổ, đi tới chùa, phóng to, chụp ảnh cổng và mặt tiền chánh điện
  await openMap(page);
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await page.getByRole('menuitem', { name: 'Chùa' }).click();
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 60_000 }).toBe(false);
  const zin = page.getByRole('button', { name: 'Phóng to' });
  for (let i = 0; i < 12 && (await zin.isEnabled()); i++) {
    await zin.click();
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(800);
  const at = (k: 'gate' | 'hall') => async (): Promise<[number, number]> => {
    const p = (await village(page)).parts.temple;
    return [p[k][0], p[k][1]];
  };
  await dragMapTo(page, at('gate'));
  await evidence(page, 'TC-110', 'S26-gate');
  await dragMapTo(page, at('hall'));
  await evidence(page, 'TC-110', 'S26-hall');
  // 4. Xem danh sách tệp tải về
  const models = files.filter((u) => MODEL.test(u));
  console.log(JSON.stringify({ hd, cap, requests: files.length, models }));
  if (hd.quality === 0) expect(hd.ratio, 'best quality: pixel ratio 2 or the cap').toBeCloseTo(cap, 1);
  else expect(hd.ratio, `data-quality ${hd.quality}: a lower ratio is right (AC-15.7)`).toBeLessThanOrEqual(cap + 0.01);
  expect(models).toEqual([]);
  // QA run 2026-12-08-1457, screenshots TC-110-S32-hall, -S26-gate, -S26-hall (DPR 2)
  judged('TC-110', {
    'S32: smooth (antialiased) edges and soft shadows': true,
    'S32 hall: Buddha statue, altar, cushions, red columns clearly seen': true,
    'S26 #2: three-bay paifang gate (4 red pillars, high middle roof + two lower side roofs, gold-framed plaque)': true,
    'S26 #5: hall facade with round windows, round red door, two-tier roof, double stone stair': true,
  });
});
