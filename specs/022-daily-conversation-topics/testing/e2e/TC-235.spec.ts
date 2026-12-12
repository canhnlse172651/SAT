/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, newHv, openMap3d, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const BODY = 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.';

function recordEvents(page: Page) {
  const events: { body: any; status: number }[] = [];
  page.on('response', (r) => {
    if (r.url().includes('/api/client-events') && r.request().method() === 'POST')
      events.push({ body: r.request().postDataJSON(), status: r.status() });
  });
  return events;
}

async function checkScreen(page: Page, tag: string) {
  const err = page.locator('[data-scene3d="error"]');
  await expect(err, `${tag}: error screen`).toBeVisible({ timeout: 30_000 });
  // the top bar stays
  await expect(page.getByRole('button', { name: 'Quay lại' }).first()).toBeVisible();
  await expect(page.getByText('Khách sạn · 酒店 jiǔdiàn').first()).toBeVisible();
  await expect(page.getByText('Chặng 1/5').first()).toBeVisible();
  // skeleton, title (focused), body, "Về trang chủ"
  expect(await err.locator('.skeleton, [class*="skeleton"]').count(), `${tag}: skeleton`).toBeGreaterThan(0);
  const title = page.getByRole('heading', { name: 'Không tải được hình 3D' });
  await expect(title).toBeVisible();
  await expect(title).toBeFocused();
  await expect(page.getByText(BODY, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  // nothing of the stage, no 2D, no retry
  expect(await page.locator('.story-bubble').count(), `${tag}: bubble`).toBe(0);
  expect(await page.locator('.conv-option').count(), `${tag}: options`).toBe(0);
  expect(await page.locator('.story-panel').count(), `${tag}: bottom panel`).toBe(0);
  expect(await page.locator('[data-view="2d"]').count(), `${tag}: 2D`).toBe(0);
  expect(await page.getByRole('button', { name: 'Thử lại' }).count(), `${tag}: Thử lại`).toBe(0);
}

async function checkEvents(page: Page, events: { body: any; status: number }[], reason: string, tag: string) {
  await expect.poll(() => events.length, { timeout: 10_000 }).toBeGreaterThan(0);
  await page.waitForTimeout(1000);
  const fullUa = await page.evaluate(() => navigator.userAgent);
  console.log(`[TC-235] ${tag} events`, JSON.stringify(events));
  expect(events.length, `${tag}: exactly one event`).toBe(1);
  const e = events[0]!;
  expect(e.status).toBe(204);
  expect(e.body.screen).toBe('S31');
  expect(e.body.reason).toBe(reason);
  for (const k of ['dpr', 'width', 'height', 'coarse', 'ua']) expect(e.body, `${tag}: ${k}`).toHaveProperty(k);
  expect(e.body.ua).not.toBe(fullUa);
  expect(e.body.ua.length).toBeLessThan(40);
  const raw = JSON.stringify(e.body);
  expect(raw).not.toMatch(/@|HV QA|Mozilla/);
}

async function leave(page: Page, how: 'home' | 'back', tag: string) {
  if (how === 'home') {
    await page.getByRole('button', { name: 'Về trang chủ' }).click();
    await expect(page, `${tag}: S01`).toHaveURL(/\/hv$/, { timeout: 30_000 });
  } else {
    await page.getByRole('button', { name: 'Quay lại' }).first().click();
    await expect(page, `${tag}: S26`).toHaveURL(/\/giai-tri$/, { timeout: 30_000 });
  }
}

for (const [vp, how] of [
  [PHONE, 'home'],
  [DESKTOP, 'back'],
] as const) {
  test(`[022:AC-21.6] [022:NFR-10] TC-235 S31 Khách sạn without 3D — error screen, one client event, ${how === 'home' ? '"Về trang chủ"' : '"Quay lại"'} (${vp.width}px)`, async ({ browser }) => {
    test.setTimeout(360_000);
    const tag0 = `${vp.width}`;
    // lần 1: WebGL off
    const one = await newHv(browser, { viewport: vp, noWebGL: true });
    const ev1 = recordEvents(one.page);
    await one.page.goto('/giai-tri/giao-tiep/khach-san');
    await checkScreen(one.page, `${tag0} lần 1`);
    await checkEvents(one.page, ev1, 'noWebGL', `${tag0} lần 1`);
    await evidence(one.page, 'TC-235', `${tag0}-1`);
    await leave(one.page, how, `${tag0} lần 1`);

    // lần 2: every load of the 3D chunk fails, also after the page reloads itself
    const two = await newHv(browser, { viewport: vp });
    const ev2 = recordEvents(two.page);
    await two.page.route('**/assets/story-scene-*.js', (r) => r.abort('failed'));
    await two.page.goto('/giai-tri/giao-tiep/khach-san');
    await checkScreen(two.page, `${tag0} lần 2`);
    await checkEvents(two.page, ev2, 'chunk', `${tag0} lần 2`);
    await evidence(two.page, 'TC-235', `${tag0}-2`);
    await leave(two.page, how, `${tag0} lần 2`);

    // lần 3: from the "Khách sạn" building on S26, WebGL lost in the middle of stage 1, never restored
    const three = await newHv(browser, { viewport: vp, voice: true });
    const ev3 = recordEvents(three.page);
    await openMap3d(three.page);
    const name = three.page.locator('.village-label[data-item="conv2"]');
    await name.focus();
    await three.page.waitForTimeout(400);
    await name.click();
    await expect(three.page).toHaveURL(/\/giai-tri\/giao-tiep\/khach-san$/, { timeout: 60_000 });
    await waitPhase(three.page, ['await'], 60_000);
    await three.page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(three.page, ['stage'], 30_000);
    await three.page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
    await expect.poll(async () => (await story(three.page)).turn, { timeout: 20_000 }).toBeGreaterThan(0);
    await three.page.waitForTimeout(300);
    await three.page.evaluate(() => {
      (window as any).__spoken.length = 0;
      const c = document.querySelector<HTMLCanvasElement>('.story-stage canvas')!;
      const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
      gl.getExtension('WEBGL_lose_context')!.loseContext();
    });
    await three.page.waitForTimeout(2500);
    expect(await three.page.locator('[data-scene3d="error"]').count(), `${tag0} lần 3: no error before 3 s`).toBe(0);
    await three.page.waitForTimeout(1200);
    await checkScreen(three.page, `${tag0} lần 3`);
    const spoken = await three.page.evaluate(() => (window as any).__spoken as any[]);
    console.log(`[TC-235] ${tag0} lần 3 spoken after loss`, JSON.stringify(spoken));
    expect(spoken, `${tag0} lần 3: speech stopped`).toContain('cancel');
    await checkEvents(three.page, ev3, 'contextLost', `${tag0} lần 3`);
    await evidence(three.page, 'TC-235', `${tag0}-3`);
    await leave(three.page, how, `${tag0} lần 3`);
  });
}
