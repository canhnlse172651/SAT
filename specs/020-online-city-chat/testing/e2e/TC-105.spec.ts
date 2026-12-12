import { expect, test, type Page } from '@playwright/test';
import { MAP, channelIcon, city, closeOpened, evidence, hvOf, inviteBox, inviteFromList, onlineButton, openCity, player, playersDialog, state, within } from './helpers';

test.afterEach(closeOpened);

/** Records the POST /api/client-events bodies of `page`. */
function clientEvents(page: Page): string[] {
  const out: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/client-events')) out.push(r.postData() ?? '');
  });
  return out;
}
/** Nothing of the online city on `page` (error screen). */
async function noCity(page: Page) {
  await expect(page.locator('.city-layer')).toHaveCount(0);
  await expect(page.locator('[data-city]')).toHaveCount(0);
  await expect(onlineButton(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Đang online/ })).toHaveCount(0);
  await expect(channelIcon(page)).toHaveCount(0);
  await expect(page.locator('section.city-panel')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.locator('.city-tag__name')).toHaveCount(0);
}
/** B keeps "Đang online: 1" and never lists A for 10 s. */
async function bAlone(b: Page, aId: string) {
  for (let k = 0; k < 20; k++) {
    const s = await state(b);
    expect(s.online, 'B "Đang online"').toBe(1);
    expect((s.players ?? []).map((p: any) => p.id)).not.toContain(aId);
    await b.waitForTimeout(500);
  }
  await onlineButton(b).click();
  await expect(playersDialog(b).locator(`[data-player="${aId}"]`)).toHaveCount(0);
  await b.keyboard.press('Escape');
}

test('[020:AC-1.10] TC-105 S26 that cannot show 3D (no WebGL, 3D files failing after the retries, lost context not restored) shows 019\'s error screen with nothing of the city and one client event; the HV is not (or no longer) in the city', async ({ browser }) => {
  test.setTimeout(360_000);
  const { g, hvs: [b] } = await city(browser, ['Lê Bích']);
  await openCity(b!.page);
  const errScreen = (p: Page) => p.locator('[data-scene3d="error"]');
  const checkEvent = (bodies: string[], reason: string, a: { name: string; email?: string }) => {
    console.log('TC-105 client-events', reason, JSON.stringify(bodies));
    expect(bodies.length, `POST /api/client-events (${reason})`).toBe(1);
    expect(bodies[0]).toContain(reason);
    expect(bodies[0]).not.toContain(a.name);
    if (a.email) expect(bodies[0]).not.toContain(a.email);
  };

  // Lần 1: no WebGL
  {
    const a = await hvOf(browser, g.page, 'Trần An', { noWebGL: true });
    const events = clientEvents(a.page);
    await a.page.goto(MAP);
    await expect(errScreen(a.page)).toBeVisible({ timeout: 30_000 });
    await expect(errScreen(a.page).getByText('Không tải được hình 3D')).toBeVisible();
    await expect(errScreen(a.page).getByRole('button', { name: 'Về trang chủ' }).or(errScreen(a.page).getByRole('link', { name: 'Về trang chủ' }))).toBeVisible();
    await bAlone(b!.page, a.id);
    await noCity(a.page);
    await a.page.waitForTimeout(1000);
    checkEvent(events, 'noWebGL', a);
    await evidence(a.page, 'TC-105', 1);
    await a.ctx.close();
  }

  // Lần 2: WebGL, every load of S26's 3D file fails (retries and after the reload)
  {
    const a = await hvOf(browser, g.page, 'Trần Anh');
    const loads: number[] = [];
    await a.page.route(/\/assets\/city-scene-[^/]+\.js$/, (r) => {
      loads.push(Date.now());
      return r.abort('failed');
    });
    const events = clientEvents(a.page);
    await a.page.goto(MAP);
    await expect(errScreen(a.page)).toBeVisible({ timeout: 60_000 });
    const shownAfter = loads.length;
    const gaps = loads.slice(1).map((t, i) => t - loads[i]!);
    console.log('TC-105 3D file loads', loads.length, 'gaps ms', JSON.stringify(gaps));
    expect(shownAfter, 'loads of the 3D file before the error screen').toBeGreaterThanOrEqual(3);
    expect(gaps[0]!, 'first retry ~0,5 s').toBeGreaterThanOrEqual(250);
    expect(gaps[0]!, 'first retry ~0,5 s').toBeLessThanOrEqual(1000);
    expect(gaps[1]!, 'second retry ~1,5 s').toBeGreaterThanOrEqual(750);
    expect(gaps[1]!, 'second retry ~1,5 s').toBeLessThanOrEqual(3000);
    await bAlone(b!.page, a.id);
    await noCity(a.page);
    await a.page.waitForTimeout(1000);
    checkEvent(events, 'chunk', a);
    await evidence(a.page, 'TC-105', 2);
    await a.ctx.close();
  }

  // Lần 3: A in the city with B, B invited A; A's 3D context is lost and never restored
  {
    const a = await hvOf(browser, g.page, 'Trần Ân');
    const events = clientEvents(a.page);
    await openCity(a.page);
    await expect.poll(async () => (await player(b!.page, a.id))?.near, { timeout: 10_000 }).toBe(true);
    await inviteFromList(b!.page, a.id);
    await expect(inviteBox(a.page)).toBeVisible();
    const lost = await a.page.evaluate(() => {
      for (const c of Array.from(document.querySelectorAll('canvas'))) {
        const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
        const ext = gl?.getExtension('WEBGL_lose_context');
        if (ext) {
          ext.loseContext();
          return true;
        }
      }
      return false;
    });
    expect(lost, 'a 3D canvas to lose').toBe(true);
    const t0 = Date.now();
    let reloadingAt: number | null = null;
    let errAt: number | null = null;
    while (Date.now() - t0 < 8000 && errAt === null) {
      if (reloadingAt === null && (await a.page.getByText('Đang tải lại hình…').isVisible().catch(() => false))) reloadingAt = Date.now() - t0;
      if (await errScreen(a.page).isVisible().catch(() => false)) errAt = Date.now() - t0;
      if (errAt === null && Date.now() - t0 < 3000) expect(!!(await player(b!.page, a.id)), `B still sees A at ${Date.now() - t0} ms`).toBe(true);
      await a.page.waitForTimeout(50);
    }
    console.log('TC-105 lost context: "Đang tải lại hình…" at', reloadingAt, 'ms, error screen at', errAt, 'ms');
    expect(reloadingAt, '"Đang tải lại hình…" after ~1 s').not.toBeNull();
    expect(reloadingAt!).toBeGreaterThanOrEqual(500);
    expect(reloadingAt!).toBeLessThanOrEqual(2000);
    expect(errAt, 'error screen').not.toBeNull();
    expect(errAt!, 'no error screen in the first 3 s').toBeGreaterThanOrEqual(3000);
    expect(errAt!, 'error screen after ~3 s').toBeLessThanOrEqual(4500);
    const gone = await within(async () => !(await player(b!.page, a.id)) && (await state(b!.page)).online === 1, 10_000, 25);
    console.log('TC-105 A gone on B after the error screen ms', gone);
    expect(gone).toBeLessThanOrEqual(2000);
    await expect(b!.page.getByText('Lời mời đã bị hủy.')).toBeVisible({ timeout: 3000 });
    await noCity(a.page);
    await a.page.waitForTimeout(1000);
    checkEvent(events, 'contextLost', a);
    await evidence(a.page, 'TC-105', 3);
    await evidence(b!.page, 'TC-105', 4);
  }
});
