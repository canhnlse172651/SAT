import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, PHONE, badge, closeOpened, evidence, missionsButton, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

const CANVAS = '.village-map canvas';
async function lose(page: Page) {
  await page.locator(CANVAS).first().evaluate((c: HTMLCanvasElement) => {
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) throw new Error('no WEBGL_lose_context');
    (window as unknown as { __qaLose: unknown }).__qaLose = ext;
    ext.loseContext();
  });
}
async function restore(page: Page) {
  await page.evaluate(() => (window as unknown as { __qaLose: { restoreContext(): void } }).__qaLose.restoreContext());
}
/** Number of distinct colours (rounded to 16 levels) in a screenshot of the map canvas: > 1 = the map is drawn. */
async function colours(page: Page): Promise<number> {
  const png = await page.locator(CANVAS).first().screenshot();
  return page.evaluate(async (b64) => {
    // no fetch(): the app's CSP (connect-src) refuses data: URLs
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const img = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const set = new Set<number>();
    for (let i = 0; i < d.length; i += 4 * 97) set.add(((d[i]! >> 4) << 8) | ((d[i + 1]! >> 4) << 4) | (d[i + 2]! >> 4));
    return set.size;
  }, png.toString('base64'));
}

// V26-99: a lost WebGL context that comes back within 3 s keeps S26 and the state of 023 (AC-4.7).
for (const vp of [DESKTOP, PHONE]) {
  test(`[023:AC-4.7] TC-116 context lost and back within 3 s: "Đang tải lại hình…", the panel, its focus and "Đi tới" keep their state (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(300_000);
    const { page } = await newHv(browser, { viewport: vp });
    const events: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/api/client-events')) events.push(r.postData() ?? '');
    });
    await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [0, 0, 1]);
    await openMap(page);
    const origin = await page.evaluate(() => performance.timeOrigin);
    const restoring = page.getByText('Đang tải lại hình…');
    const error = page.locator('[data-scene3d="error"]');
    // 1. the panel, focus on "Nhận thưởng"
    const panel = await openPanel(page);
    const claimBtn = row(page, 'run-1').getByRole('button', { name: 'Nhận thưởng' });
    await claimBtn.focus();
    await expect(claimBtn).toBeFocused();
    const btnBox = (await missionsButton(page).boundingBox())!;
    // 2. lose the context
    await lose(page);
    // 3. after 1,2 s
    await page.waitForTimeout(1200);
    await expect(restoring).toBeVisible();
    await expect(panel).toBeVisible();
    await expect(panel.locator('.mission-row:not(.mission-row--bonus)')).toHaveCount(3);
    await expect(claimBtn).toBeFocused();
    const during = (await missionsButton(page).boundingBox())!;
    expect(Math.abs(during.x - btnBox.x) + Math.abs(during.y - btnBox.y)).toBeLessThan(2);
    await expect(badge(page)).toHaveAttribute('data-badge', '1');
    await expect(error).toHaveCount(0);
    await evidence(page, 'TC-116', `${vp.width}-restoring`);
    // 4. restore before second 3
    await restore(page);
    await expect(restoring).toHaveCount(0, { timeout: 5000 });
    await expect.poll(() => colours(page), { timeout: 10_000 }).toBeGreaterThan(8);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(origin);
    await expect(error).toHaveCount(0);
    // 5. "Nhận thưởng"
    await page.keyboard.press('Enter');
    await expect(panel.locator('.missions-panel__line')).toHaveText('+30 xu đã được cộng vào ví.');
    await expect(row(page, 'run-1')).toHaveAttribute('data-state', 'claimed');
    await expect(row(page, 'run-1').locator('.mission-row__state')).toHaveText('Đã nhận');
    await evidence(page, 'TC-116', `${vp.width}-claimed`);
    // 6. "Đi tới" on "Hoạt động"; while walking, lose and restore the context again
    await page.keyboard.press('Escape');
    await openPanel(page);
    await row(page, 'temple').getByRole('button', { name: 'Đi tới' }).click();
    await expect.poll(async () => (await village(page)).guide, { timeout: 10_000 }).toBe('temple');
    await expect.poll(async () => (await village(page)).goal, { timeout: 10_000 }).not.toBeNull();
    await lose(page);
    await page.waitForTimeout(1200);
    await expect(restoring).toBeVisible();
    await restore(page);
    await expect(restoring).toHaveCount(0, { timeout: 5000 });
    await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('temple');
    await expect.poll(async () => (await village(page)).goal, { timeout: 120_000 }).toBeNull();
    const v = await village(page);
    const d = v.doors.temple;
    expect(Math.hypot(v.player.x - d[0], v.player.z - d[1])).toBeLessThan(2);
    await page.waitForTimeout(1500);
    await expect(page).toHaveURL(/\/giai-tri$/);
    await expect(page.locator('[data-screen="S32"]')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
    await expect(error).toHaveCount(0);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(origin);
    await evidence(page, 'TC-116', `${vp.width}-arrived`);
    console.log('client events', events);
    expect(events, 'no POST /api/client-events').toEqual([]);
  });
}
