/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, centreOn, mapBox, openMap3d, seedHv, toPlaza, village, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

const TITLE: Record<string, [string, string]> = {
  airport: [TOPIC('san-bay'), 'Sân bay · 机场 jīchǎng'],
  station: [TOPIC('ga-tau-san-bay'), 'Ga tàu · 火车站 huǒchēzhàn'],
};

/** Watches the map after a tap until S31 opens: walked? highlighted? another screen between? */
async function untilOpened(page: Page, id: string) {
  let sawHighlight = false;
  let sawWalk = false;
  let sawOther = '';
  for (let i = 0; i < 400 && page.url().endsWith(MAP); i++) {
    const v = await village(page).catch(() => null);
    if (v) {
      if (v.highlight === id) sawHighlight = true;
      if (v.player?.walking) sawWalk = true;
    }
    const s = await page.locator('[data-screen]').first().getAttribute('data-screen').catch(() => null);
    if (s && s !== 'S26') sawOther = s;
    await page.waitForTimeout(100);
  }
  const [path, title] = TITLE[id]!;
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  expect(['', 'S31'], 'no loading screen / lobby between').toContain(sawOther);
  return { sawHighlight, sawWalk };
}

/** Back on the map, at the door: walks ~8 m away first so the next tap starts a walk. */
async function backAndStepAway(page: Page, id: string) {
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  if (await ok.isVisible().catch(() => false)) await ok.click();
  await toPlaza(page);
  await zoomTo(page, 0.35);
  const d = (await village(page)).doors[id];
  await centreOn(page, d[0], d[1] + 6);
  await waitStill(page);
}

async function tapPart(page: Page, id: string, part: string) {
  for (let k = 0; k < 4; k++) {
    const q = (await village(page)).parts?.[id]?.[part];
    const bx = await mapBox(page);
    if (!q || (q[0] > 40 && q[1] > 40 && q[0] < bx.width - 40 && q[1] < bx.height - 120)) break;
    const cx = bx.x + bx.width / 2;
    const cy = bx.y + bx.height / 2;
    const dx = Math.max(-300, Math.min(300, bx.width / 2 - q[0]));
    const dy = Math.max(-300, Math.min(300, bx.height / 2 - q[1]));
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let j = 1; j <= 8; j++) await page.mouse.move(cx + (dx * j) / 8, cy + (dy * j) / 8);
    await page.mouse.up();
    await page.waitForTimeout(300);
  }
  const v = await village(page);
  const p = v.parts?.[id]?.[part];
  expect(p, `${id}.${part} tappable`).toBeTruthy();
  const box = await mapBox(page);
  expect(p[0] >= 0 && p[1] >= 0 && p[0] <= box.width && p[1] <= box.height, `${id}.${part} on screen ${p}`).toBe(true);
  await page.mouse.click(box.x + p[0], box.y + p[1]);
}

test('[022:AC-2.3] TC-147 "Sân bay" (name, tower, plane) and "Ga tàu" (name, train, platform) walk to the terminal door, highlighted, then open S31', async ({ browser }) => {
  test.setTimeout(900_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  for (const [id, parts] of [['airport', ['tower', 'plane1']], ['station', ['train', 'platform']]] as const) {
    // the name, from the plaza
    await openMap3d(page);
    await toPlaza(page);
    const name = page.locator(`.village-label[data-item="${id}"]`);
    await name.focus();
    await page.waitForTimeout(800);
    await name.click();
    const r0 = await untilOpened(page, id);
    expect(r0.sawWalk, `${id} name: walked`).toBe(true);
    expect(r0.sawHighlight, `${id} name: highlighted`).toBe(true);
    await evidence(page, 'TC-147', `${id}-name`);
    for (const part of parts) {
      await backAndStepAway(page, id);
      await tapPart(page, id, part);
      const r = await untilOpened(page, id);
      expect(r.sawWalk, `${id}.${part}: walked`).toBe(true);
      expect(r.sawHighlight, `${id}.${part}: highlighted`).toBe(true);
      await evidence(page, 'TC-147', `${id}-${part}`);
    }
    // standing at the door: opens at once
    await page.getByRole('button', { name: 'Quay lại' }).click();
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
    const v = await village(page);
    expect(Math.hypot(v.player.x - v.doors[id][0], v.player.z - v.doors[id][1])).toBeLessThan(1.5);
    const t0 = Date.now();
    await page.locator(`.village-label[data-item="${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${TITLE[id]![0]}$`), { timeout: 5000 });
    expect(Date.now() - t0, `${id}: at the door opens at once`).toBeLessThan(3000);
  }
});
