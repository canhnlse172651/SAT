import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, missionsButton, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

// V26-99: no "đứng yên" mode on a slow device — the map lowers its quality and the chibi still walks (AC-13.4).
test('[023:AC-13.4] TC-115 CPU 6× slower, no reduced motion: "Đi tới" the temple still walks step by step to the "Chùa" door, nothing opens, no still mode', async ({ browser }) => {
  test.setTimeout(420_000);
  const { ctx, page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(page);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  try {
    // 1. ~5 s of interaction (drags, taps) so the map lowers its picture quality
    const map = (await page.locator('.village-map').first().boundingBox())!;
    const cx = map.x + map.width / 2;
    const cy = map.y + map.height / 2;
    const t0 = Date.now();
    while (Date.now() - t0 < 5000) {
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      await page.mouse.move(cx + 60, cy + 40, { steps: 6 });
      await page.mouse.move(cx - 40, cy - 30, { steps: 6 });
      await page.mouse.up();
    }
    const v0 = await village(page);
    console.log('after interaction: scene', v0.scene, 'fps', v0.fps, 'quality', JSON.stringify(v0.quality ?? null));
    expect(v0.scene).toBe('3d');
    // 2. the panel → "Đi tới" on "Cầu nguyện và cúng dường ở Chùa"
    await openPanel(page);
    await row(page, 'temple').getByRole('button', { name: 'Đi tới' }).click();
    await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
    await expect.poll(async () => (await village(page)).guide, { timeout: 10_000 }).toBe('temple');
    // 3. [data-village] every 200 ms until goal = null
    const reads: { x: number; z: number; goal: unknown; scene: string }[] = [];
    const start = Date.now();
    for (;;) {
      const v = await village(page);
      reads.push({ x: v.player.x, z: v.player.z, goal: v.goal, scene: v.scene });
      if (v.goal === null && reads.length > 3) break;
      if (Date.now() - start > 300_000) throw new Error('the walk did not end in 300 s');
      await page.waitForTimeout(200);
    }
    const walking = reads.filter((r) => r.goal !== null);
    const first = reads[0]!;
    const last = reads[reads.length - 1]!;
    const total = Math.hypot(last.x - first.x, last.z - first.z);
    let maxStep = 0;
    for (let i = 1; i < reads.length; i++) maxStep = Math.max(maxStep, Math.hypot(reads[i]!.x - reads[i - 1]!.x, reads[i]!.z - reads[i - 1]!.z));
    const v = await village(page);
    const d = v.doors.temple;
    const toDoor = Math.hypot(v.player.x - d[0], v.player.z - d[1]);
    console.log(`reads ${reads.length}, walking ${walking.length}, total ${total.toFixed(1)} m, max step ${maxStep.toFixed(2)} m, to door ${toDoor.toFixed(2)} m, ${((Date.now() - start) / 1000).toFixed(1)} s, scenes ${[...new Set(reads.map((r) => r.scene))].join(',')}`);
    expect(walking.length, 'goal ≠ null in many consecutive reads').toBeGreaterThanOrEqual(10);
    expect(total).toBeGreaterThan(10);
    expect(maxStep, 'no jump to the goal in one read').toBeLessThan(total / 4);
    expect(new Set(reads.map((r) => r.scene))).toEqual(new Set(['3d']));
    expect(toDoor).toBeLessThan(2);
    await page.waitForTimeout(1500);
    await expect(page).toHaveURL(/\/giai-tri$/);
    await expect(page.locator('[data-screen="S32"]')).toHaveCount(0);
    await expect(page.getByText(/đứng yên/i)).toHaveCount(0);
    await evidence(page, 'TC-115', 1);
    // "Nhiệm vụ", the panel and "Nhận thưởng" still work
    await expect(missionsButton(page)).toBeVisible();
    const panel = await openPanel(page);
    await row(page, 'run-1').getByRole('button', { name: 'Nhận thưởng' }).click();
    await expect(panel.locator('.missions-panel__line')).toHaveText('+30 xu đã được cộng vào ví.', { timeout: 20_000 });
    await expect(row(page, 'run-1')).toHaveAttribute('data-state', 'claimed');
    await evidence(page, 'TC-115', 2);
  } finally {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => undefined);
  }
});
