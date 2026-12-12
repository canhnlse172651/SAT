import { type Page, expect, test } from '@playwright/test';
import { CUSHIONS, HALL, HD, PHONE, cameraOf, closeOpened, evidence, inHall, judged, newHv, openTemple, sitOn, temple, waitStill, walkTo } from './helpers';

test.afterEach(closeOpened);

/** packages/shared temple.ts CUSHION_R — read-only copy. */
const CUSHION_R = 0.34;
/** Same column (3rd), front row and back row. */
const FRONT = CUSHIONS[2]!;
const BACK = CUSHIONS[20]!;

const canvas = (page: Page) => page.locator('.temple-stage__host canvas');

/** One reading: camera kind, area, area name; screen sizes of a front / back cushion and the screen angles of the floor edges. */
async function read(page: Page, tag: string) {
  const host = (await page.locator('.temple-stage__host').boundingBox())!;
  const cam = await cameraOf(page);
  const st = await temple(page);
  const bar = (await page.locator('.temple-bar__area').innerText()).trim();
  const m = cam?.m ?? [];
  const proj = (x: number, z: number, y = 0) => {
    const cx = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!;
    const cy = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!;
    const w = m[3]! * x + m[7]! * y + m[11]! * z + m[15]!;
    return { x: host.x + ((cx / w + 1) / 2) * host.width, y: host.y + ((1 - cy / w) / 2) * host.height };
  };
  const size = (c: { x: number; z: number }) => {
    const l = proj(c.x - CUSHION_R, c.z);
    const r = proj(c.x + CUSHION_R, c.z);
    const f = proj(c.x, c.z - CUSHION_R);
    const b = proj(c.x, c.z + CUSHION_R);
    return { across: Math.hypot(r.x - l.x, r.y - l.y), deep: Math.hypot(b.x - f.x, b.y - f.y) };
  };
  const angle = (a: { x: number; y: number }, b: { x: number; y: number }) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const diff = (a: number, b: number) => {
    const d = Math.abs(a - b) % 180;
    return Math.min(d, 180 - d);
  };
  let sizes = null;
  let edges = null;
  if (m.length === 16) {
    const fr = size(FRONT);
    const bk = size(BACK);
    sizes = { front: fr, back: bk, dAcross: Math.abs(fr.across - bk.across), dDeep: Math.abs(fr.deep - bk.deep) };
    // the two side edges of the floor (corners of the same side, near and far) and the front / back edges
    const left = angle(proj(HALL.x0, HALL.z0), proj(HALL.x0, HALL.z1));
    const right = angle(proj(HALL.x1, HALL.z0), proj(HALL.x1, HALL.z1));
    const back = angle(proj(HALL.x0, HALL.z0), proj(HALL.x1, HALL.z0));
    const front = angle(proj(HALL.x0, HALL.z1), proj(HALL.x1, HALL.z1));
    // rows of cushions: the line through the front row and the line through the back row
    const rowF = angle(proj(CUSHIONS[0]!.x, CUSHIONS[0]!.z), proj(CUSHIONS[5]!.x, CUSHIONS[5]!.z));
    const rowB = angle(proj(CUSHIONS[18]!.x, CUSHIONS[18]!.z), proj(CUSHIONS[23]!.x, CUSHIONS[23]!.z));
    edges = { sides: diff(left, right), ends: diff(back, front), rows: diff(rowF, rowB) };
  }
  return { tag, kind: cam?.kind ?? null, area: st.area, bar, sizes, edges };
}
function expectFlat(r: Awaited<ReturnType<typeof read>>) {
  expect.soft(r.kind, `${r.tag}: camera`).toBe('orthographic');
  expect.soft(r.area, `${r.tag}: data-area`).toBe('hall');
  expect.soft(r.bar, `${r.tag}: area name`).toBe('Chánh điện');
  expect.soft(r.sizes?.dAcross ?? 99, `${r.tag}: back-row cushion as wide as the front-row one (≤ 1 px)`).toBeLessThanOrEqual(1);
  expect.soft(r.sizes?.dDeep ?? 99, `${r.tag}: back-row cushion as deep as the front-row one (≤ 1 px)`).toBeLessThanOrEqual(1);
  expect.soft(r.edges?.sides ?? 99, `${r.tag}: the two side edges of the floor parallel (≤ 0.5°)`).toBeLessThanOrEqual(0.5);
  expect.soft(r.edges?.ends ?? 99, `${r.tag}: the front and back edges of the floor parallel (≤ 0.5°)`).toBeLessThanOrEqual(0.5);
  expect.soft(r.edges?.rows ?? 99, `${r.tag}: the front and back rows of cushions parallel (≤ 0.5°)`).toBeLessThanOrEqual(0.5);
}

test('[024:AC-4.8] [024:AC-4.6] TC-124 S32 is never shown in the courtyard perspective: always orthographic "hall" — after walks, resizing, "Dùng ở đây" and a restored 3D context', async ({ browser }) => {
  test.setTimeout(300_000);
  const mot = await newHv(browser, { viewport: HD });
  const page = mot.page;
  const reads: Awaited<ReturnType<typeof read>>[] = [];
  // 1. Mở S32, chờ khung cảnh sẵn sàng; đọc data-camera, data-area; đổi điểm 3D ra điểm màn hình
  await openTemple(page);
  await inHall(page);
  reads.push(await read(page, '1 opened'));
  await evidence(page, 'TC-124', 1);
  // 2. Đi tới hai đầu các hàng bồ đoàn, ngồi một bồ đoàn, "Đứng dậy" — đọc lại sau mỗi thao tác
  const z = (CUSHIONS[6]!.z + CUSHIONS[12]!.z) / 2;
  await walkTo(page, { x: CUSHIONS[0]!.x - 1.2, z });
  reads.push(await read(page, '2 left end of the rows'));
  await evidence(page, 'TC-124', '2-left');
  await walkTo(page, { x: CUSHIONS[5]!.x + 1.2, z });
  reads.push(await read(page, '2 right end of the rows'));
  await evidence(page, 'TC-124', '2-right');
  await sitOn(page, 17);
  reads.push(await read(page, '2 seated'));
  await page.getByRole('button', { name: 'Đứng dậy' }).click();
  await expect.poll(async () => (await temple(page)).you?.pose, { timeout: 10_000 }).not.toBe('kneel');
  await waitStill(page);
  reads.push(await read(page, '2 stood up'));
  // 3. Đổi cửa sổ sang 390 × 844 rồi về 1280 × 720, đọc lại
  await page.setViewportSize(PHONE);
  await page.waitForTimeout(1500);
  reads.push(await read(page, '3 at 390×844'));
  await evidence(page, 'TC-124', '3-390');
  await page.setViewportSize(HD);
  await page.waitForTimeout(1500);
  reads.push(await read(page, '3 back at 1280×720'));
  // 4. Mở S32 ở thẻ thứ hai, quay về thẻ đầu, chọn "Dùng ở đây"
  const b = await mot.ctx.newPage();
  await openTemple(b);
  await page.bringToFront();
  await page.getByRole('button', { name: 'Dùng ở đây' }).click();
  await expect(page.getByRole('button', { name: 'Dùng ở đây' })).toHaveCount(0);
  await inHall(page);
  reads.push(await read(page, '4 "Dùng ở đây"'));
  await evidence(page, 'TC-124', 4);
  await b.close();
  // 5. loseContext() rồi restoreContext() trong 1 giây, chờ khung cảnh tiếp tục, đọc lại
  await page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.temple-stage__host canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    const ext = gl.getExtension('WEBGL_lose_context')!;
    (window as unknown as { __ext: WEBGL_lose_context }).__ext = ext;
    ext.loseContext();
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => (window as unknown as { __ext: WEBGL_lose_context }).__ext.restoreContext());
  await expect(canvas(page)).toHaveAttribute('data-context', 'restored', { timeout: 2000 });
  await page.waitForTimeout(1500);
  reads.push(await read(page, '5 restored'));
  await evidence(page, 'TC-124', 5);
  console.log(JSON.stringify(reads));
  for (const r of reads) expectFlat(r);
  // QA run 2026-12-09-0532, screenshots TC-124-1, -2-left, -2-right, -3-390, -4, -5
  judged('TC-124', { 'no paifang gate with its 福 plaque and no hall front seen from outside in any picture — always the inside of the hall': true });
});
