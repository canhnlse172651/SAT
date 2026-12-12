/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, openMap3d, story } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.8] TC-238 S31 Khách sạn keeps the skeleton until the 3D place is drawn: nothing of the stage, no taps, no reading, no focus', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await openMap3d(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.evaluate(() => ((window as any).__spoken.length = 0));
  const name = page.locator('.village-label[data-item="conv2"]');
  await name.focus();
  await name.click();
  await expect(page).toHaveURL(/\/giai-tri\/giao-tiep\/khach-san$/, { timeout: 120_000 });
  await expect.poll(async () => (await story(page).catch(() => ({}))).phase, { timeout: 60_000, intervals: [50] }).toBe('loading');
  // 2. while loading
  await evidence(page, 'TC-238', 'loading');
  await expect(page.getByRole('button', { name: 'Quay lại' }).first()).toBeVisible();
  await expect(page.getByText('Khách sạn · 酒店 jiǔdiàn').first()).toBeVisible();
  await expect(page.getByText('Chặng 1/5').first()).toBeVisible();
  expect(await page.locator('[aria-busy="true"]').count(), 'skeleton (aria-busy)').toBeGreaterThan(0);
  const visible = async (sel: string) => {
    const l = page.locator(sel);
    const n = await l.count();
    for (let i = 0; i < n; i++) if (await l.nth(i).isVisible()) return true;
    return false;
  };
  const during = {
    panel: await visible('.story-panel'),
    marker: await visible('.story-marker'),
    bubble: await visible('.story-bubble'),
    options: await visible('.conv-option'),
    talk: await page.getByRole('button', { name: /^Nói chuyện với / }).isVisible().catch(() => false),
    phase: (await story(page)).phase,
  };
  // a tap between the scene and the bottom panel, then Tab
  const main = (await page.locator('.story-main').boundingBox())!;
  await page.mouse.click(main.x + main.width / 2, main.y + main.height * 0.7);
  await page.keyboard.press('Tab');
  const focus = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return { inStage: !!el?.closest('.story-stage, .story-panel, .conv-option'), text: el?.textContent?.slice(0, 40) ?? '', tag: el?.tagName };
  });
  const phaseAfterTap = (await story(page)).phase;
  const spokenDuring = await page.evaluate(() => [...(window as any).__spoken]);
  console.log('[TC-238] during loading', JSON.stringify({ during, focus, phaseAfterTap, spokenDuring }));
  expect(during.phase).toBe('loading');
  expect(during.panel, 'no bottom panel').toBe(false);
  expect(during.marker, 'no marker').toBe(false);
  expect(during.bubble, 'no bubble').toBe(false);
  expect(during.options, 'no options').toBe(false);
  expect(during.talk, 'no "Nói chuyện với …"').toBe(false);
  expect(focus.inStage, 'focus not in a part of the stage').toBe(false);
  expect(spokenDuring.filter((s: any) => s !== 'cancel'), 'nothing read').toHaveLength(0);
  // 3. ready: scene and bottom panel together, every character placed, marker above Lễ tân
  await expect.poll(async () => (await story(page)).phase, { timeout: 120_000, intervals: [100] }).not.toBe('loading');
  const st = await story(page);
  const ready = {
    phase: st.phase,
    at: st.at,
    panel: await visible('.story-panel'),
    stage: await visible('.story-stage'),
    talk: await page.getByRole('button', { name: 'Nói chuyện với Lễ tân' }).isVisible().catch(() => false),
  };
  await page.waitForTimeout(500);
  const a = await anchors(page);
  const focusAfter = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return { tag: el?.tagName, cls: el?.className, text: el?.textContent?.slice(0, 40) ?? '' };
  });
  const markerBox = await page.locator('.story-marker').boundingBox().catch(() => null);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log('[TC-238] ready', JSON.stringify({ ready, anchors: Object.keys(a), marker: markerBox, receptionist: a['receptionist'] ?? null, focusAfter }));
  await evidence(page, 'TC-238', 'ready');
  expect(ready.phase).toBe('await');
  expect(ready.at, 'the tap while loading did not move the HV').not.toBe('walking');
  expect(ready.panel && ready.stage, 'scene and bottom panel shown').toBe(true);
  expect(ready.talk).toBe(true);
  expect(markerBox, 'marker shown').not.toBeNull();
  expect(Object.keys(a).filter((k) => !k.startsWith('meet:')).length, 'characters placed').toBeGreaterThanOrEqual(2);
});
