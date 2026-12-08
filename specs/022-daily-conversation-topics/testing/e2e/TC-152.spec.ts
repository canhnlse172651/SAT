/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { CIVIC_LAYOUTS } from '../../../../packages/shared/src/city';
import { DESKTOP, MAP, centreOn, closeOpened, evidence, mapBox, openMap3d, seedHv, tapGround, toPlaza, village, villageNow, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

const PATHS: Record<string, string> = {
  conv2: '/giai-tri/giao-tiep/khach-san',
  conv3: '/giai-tri/giao-tiep/sieu-thi-cho',
  conv4: '/giai-tri/giao-tiep/tra-sua-ca-phe',
};

/** A forecourt prop (from the town plan): its centre. */
function prop(kind: string, part: string) {
  const l = CIVIC_LAYOUTS.find((c) => c.kind === kind)!;
  const b = (l.boxes as any[]).find((x) => x.part === part) ?? (l.discs as any[]).find((x) => x.part === part);
  return { x: b.x as number, z: b.z as number };
}

test('[022:AC-22.4] TC-152 building parts open the topic; forecourt objects are ground: nearest walkable point, nothing highlighted, no S31', async ({ browser }) => {
  test.setTimeout(480_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  // 1 – 3: revolving door, striped canopy, the giant cup
  for (const [id, part] of [['conv2', 'revolvingDoor'], ['conv3', 'canopyL'], ['conv4', 'cup']] as const) {
    await openMap3d(page);
    await toPlaza(page);
    const d = (await village(page)).doors[id];
    await zoomTo(page, 0.5);
    await centreOn(page, d[0], d[1] - 3);
    const v = await village(page);
    const p = v.parts?.[id]?.[part];
    expect(p, `${id}.${part}`).toBeTruthy();
    const box = await mapBox(page);
    await page.mouse.click(box.x + p[0], box.y + p[1]);
    let sawHighlight = false;
    let sawWalk = false;
    for (let i = 0; i < 400 && page.url().endsWith(MAP); i++) {
      const w = await villageNow(page);
      if (w?.highlight === id) sawHighlight = true;
      if (w?.player?.walking) sawWalk = true;
      await page.waitForTimeout(100);
    }
    await expect(page).toHaveURL(new RegExp(`${PATHS[id]}$`), { timeout: 30_000 });
    expect(sawWalk, `${id}.${part}: walked`).toBe(true);
    expect(sawHighlight, `${id}.${part}: highlighted`).toBe(true);
    await evidence(page, 'TC-152', `${id}-${part}`);
  }
  // 4. forecourt objects: a terrace table, a taxi, an ambulance, the ATM
  await openMap3d(page);
  for (const [kind, part] of [['restaurant', 'table'], ['transit', 'taxi'], ['hospital', 'ambulance'], ['bank', 'atm']] as const) {
    const c = prop(kind, part);
    // far pans first at 50 % (a long drag at 100 % may stall), then the tap at 100 % as the test case says
    await zoomTo(page, 0.5);
    await centreOn(page, c.x, c.z);
    await zoomTo(page, 1);
    await centreOn(page, c.x, c.z);
    await page.waitForTimeout(400);
    await evidence(page, 'TC-152', `${kind}-${part}-before`);
    await tapGround(page, c.x, c.z);
    await page.waitForTimeout(300);
    const v = await village(page);
    console.log('[TC-152]', kind, part, JSON.stringify(c), 'goal', JSON.stringify(v.goal), 'highlight', v.highlight, 'pending', v.pending);
    expect(v.goal, `${kind} ${part}: a target marker`).not.toBeNull();
    expect(Math.hypot(v.goal.x - c.x, v.goal.z - c.z), `${kind} ${part}: the nearest walkable point`).toBeLessThan(2.5);
    expect(v.highlight ?? null, `${kind} ${part}: nothing highlighted`).toBeNull();
    expect(v.pending ?? null).toBeNull();
    await waitStill(page, 40_000);
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    const w = await village(page);
    expect(w.player.onWalk).toBe(true);
    expect(Math.hypot(w.player.x - v.goal.x, w.player.z - v.goal.z), `${kind} ${part}: walked to the marker`).toBeLessThan(0.6);
    await evidence(page, 'TC-152', `${kind}-${part}`);
  }
});
