import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { HD, TEMPLE, closeOpened, evidence, inHall, newHv, openPrayer, openTemple, prayerField, sitOn } from './helpers';

test.afterEach(closeOpened);

const CHUNK = /\/assets\/temple-scene-[^/]*\.js(\?|$)/;

/** Every POST /api/client-events of the page with its body and status. */
function recordEvents(page: Page) {
  const out: { body: Record<string, unknown>; raw: string; status: number | null }[] = [];
  page.on('request', (r) => {
    if (r.method() !== 'POST' || !/\/api\/client-events/.test(r.url())) return;
    const raw = r.postData() ?? '';
    let body: Record<string, unknown> = {};
    try {
      body = JSON.parse(raw);
    } catch {
      /* not JSON */
    }
    const e = { body, raw, status: null as number | null };
    out.push(e);
    void r.response().then((res) => (e.status = res?.status() ?? null));
  });
  return out;
}
const FIELDS = ['dpr', 'width', 'height', 'coarse', 'ua'];

test('[024:AC-15.10] [024:NFR-10] TC-121 each "Không tải được hình 3D" showing on S32 reports once: scene3dError, S32, its reason and the device class — no personal data', async ({ browser }) => {
  test.setTimeout(240_000);
  // 1. Tắt WebGL, mở S32, đọc các yêu cầu
  const a = await newHv(browser, { viewport: HD, noWebGL: true });
  const ea = recordEvents(a.page);
  await a.page.goto(TEMPLE);
  await expect(a.page.locator('[data-scene3d="error"]')).toBeVisible();
  await a.page.waitForTimeout(2000);
  const step1 = ea.slice();
  // 4. (on this error screen) Tab vài lần và đổi cỡ cửa sổ
  for (let i = 0; i < 4; i++) await a.page.keyboard.press('Tab');
  await a.page.setViewportSize({ width: 390, height: 844 });
  await a.page.waitForTimeout(800);
  await a.page.setViewportSize(HD);
  await a.page.waitForTimeout(1500);
  const step4a = ea.length;
  await evidence(a.page, 'TC-121', 1);
  // 2. Mở lại S32 có WebGL, làm mất hình 3D không trả lại, chờ 4 giây
  const b = await newHv(browser, { viewport: HD });
  const eb = recordEvents(b.page);
  await openTemple(b.page);
  await inHall(b.page);
  await sitOn(b.page, 7);
  await openPrayer(b.page);
  await prayerField(b.page).fill('Lời riêng tư không gửi');
  await b.page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.temple-stage__host canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    gl.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await b.page.waitForTimeout(4000);
  await expect(b.page.locator('[data-scene3d="error"]')).toBeVisible();
  const step2 = eb.slice();
  for (let i = 0; i < 4; i++) await b.page.keyboard.press('Tab');
  await b.page.setViewportSize({ width: 390, height: 844 });
  await b.page.waitForTimeout(1500);
  const step4b = eb.length;
  await evidence(b.page, 'TC-121', 2);
  // 3. Chặn hẳn chunk sau khi sat.chunkReload đã có giá trị, mở S32
  const c = await newHv(browser, { viewport: HD });
  const ec = recordEvents(c.page);
  await c.page.goto('/hv');
  await c.page.evaluate(() => sessionStorage.setItem('sat.chunkReload', String(Date.now() - 60_000)));
  await c.page.route(CHUNK, (route) => route.abort('failed'));
  await c.page.goto(TEMPLE);
  await expect(c.page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 20_000 });
  await c.page.waitForTimeout(2000);
  const step3 = ec.slice();
  for (let i = 0; i < 4; i++) await c.page.keyboard.press('Tab');
  await c.page.setViewportSize({ width: 390, height: 844 });
  await c.page.waitForTimeout(1500);
  const step4c = ec.length;
  await evidence(c.page, 'TC-121', 3);
  console.log(JSON.stringify({ step1, step2, step3, step4: [step4a, step4b, step4c] }));
  const check = (list: typeof step1, reason: string, who: { name: string; id: string }, tag: string) => {
    expect.soft(list.length, `${tag}: exactly 1 POST /api/client-events`).toBe(1);
    const e = list[0];
    if (!e) return;
    expect.soft(e.body['kind'], `${tag} kind`).toBe('scene3dError');
    expect.soft(e.body['screen'], `${tag} screen`).toBe('S32');
    expect.soft(e.body['reason'], `${tag} reason`).toBe(reason);
    for (const f of FIELDS) expect.soft(Object.keys(e.body), `${tag} has ${f}`).toContain(f);
    for (const secret of [who.name, who.id, '@sat.dev', 'Lời riêng tư không gửi']) expect.soft(e.raw.includes(secret), `${tag}: no "${secret}" in the body`).toBe(false);
    expect.soft(e.status, `${tag}: 204`).toBe(204);
  };
  check(step1, 'noWebGL', a, 'step 1');
  check(step2, 'contextLost', b, 'step 2');
  check(step3, 'chunk', c, 'step 3');
  expect.soft([step4a, step4b, step4c], 'step 4: no second request for the same showing').toEqual([1, 1, 1]);
});
