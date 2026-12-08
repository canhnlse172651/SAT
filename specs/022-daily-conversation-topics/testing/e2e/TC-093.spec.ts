/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, hvOf, newHv, newWorkspace, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] TC-093 the 3D dining room, the same for an HV of workspace B (picture checked by the QA agent)', async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  await a.page.goto('/giai-tri/nha-hang');
  await waitPhase(a.page, ['await']);
  await expect(a.page.locator('.story-stage canvas'), '3D room (the V26-96 data-story has no view field)').toHaveCount(1); expect(await a.page.locator('[data-scene3d="error"]').count()).toBe(0);
  await a.page.waitForTimeout(1500);
  await a.page.locator('.story-stage').screenshot({ path: `${process.env.QA_SHOTS ?? '.'}/TC-093-scene.png` }).catch(() => undefined);
  await evidence(a.page, 'TC-093', 'A');
  const meetsA = Object.fromEntries(Object.entries(await anchors(a.page)).filter(([k]) => k.startsWith('meet:')).map(([k, v]: [string, any]) => [k, [Math.round(v.x), Math.round(v.y)]]));
  const gvB = await newWorkspace(browser);
  const b = await hvOf(browser, gvB.page, { viewport: DESKTOP });
  await b.page.goto('/giai-tri/nha-hang');
  await waitPhase(b.page, ['await']);
  await b.page.waitForTimeout(1500);
  const meetsB = Object.fromEntries(Object.entries(await anchors(b.page)).filter(([k]) => k.startsWith('meet:')).map(([k, v]: [string, any]) => [k, [Math.round(v.x), Math.round(v.y)]]));
  expect(meetsB).toEqual(meetsA);
  expect(Object.keys(meetsA).sort()).toEqual(['meet:cashier', 'meet:door', 'meet:kitchen', 'meet:table']);
  await evidence(b.page, 'TC-093', 'B');
});
