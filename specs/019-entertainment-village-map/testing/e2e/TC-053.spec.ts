/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, bodyPoint, bringIntoView, closeOpened, drag, evidence, newHv, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-11.5] TC-053 reduced motion: still loading spinner, still map, jumps instead of walks', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: HD, reducedMotion: true });
  await page.goto('/giai-tri');
  const spin = page.locator('.village-loading[data-loading="page"] .village-loading__spinner');
  if (await spin.count()) {
    const anim = await spin.evaluate((e) => { const s = getComputedStyle(e); return [s.animationName, s.animationDuration, s.animationPlayState].join(' '); });
    console.log('[TC-053] spinner', anim);
    expect(/^none |\b0s\b|paused/.test(anim), 'spinner still: ' + anim).toBe(true);
  }
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.waitFor({ timeout: 8000 }).then(() => ok.click()).catch(() => undefined);
  const later = page.getByRole('button', { name: 'Để sau' });
  await later.waitFor({ timeout: 2500 }).then(() => later.click()).catch(() => undefined);
  await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toBe('still');
  await page.waitForTimeout(1500);
  const clip = { x: 0, y: 70, width: HD.width, height: HD.height - 160 };
  const a = await page.screenshot({ clip });
  await page.waitForTimeout(1000);
  const b = await page.screenshot({ clip });
  expect(a.equals(b), 'two pictures 1 s apart are the same').toBe(true);
  await evidence(page, 'TC-053', 1);
  // 2. a tap on the far sidewalk: the chibi is there at once
  const s = (await village(page)).spots.farSidewalk as [number, number];
  const seen: boolean[] = [];
  await page.mouse.click(s[0], s[1]);
  for (let k = 0; k < 10; k++) {
    seen.push((await village(page)).player.walking);
    await page.waitForTimeout(100);
  }
  const v = await village(page);
  expect(seen.some(Boolean), 'no walking frame').toBe(false);
  expect(v.goal).toBeNull();
  // 3. drag, zoom, "Về nhân vật", then the quiz building
  const t0 = (await village(page)).target;
  await drag(page, 640, 400, -120, -40);
  expect((await village(page)).target).not.toEqual(t0);
  const z0 = (await village(page)).zoom;
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await expect.poll(async () => (await village(page)).zoom).toBeGreaterThan(z0);
  await page.getByRole('button', { name: 'Về nhân vật' }).click();
  await page.waitForTimeout(150);
  const r = await village(page);
  expect(Math.abs(r.player.sx - HD.width / 2), 'the view jumped back at once').toBeLessThan(40);
  // the building must be on screen to be tapped (QA 2026-12-05: after step 2 the far sidewalk point leaves it off-screen)
  await bringIntoView(page, 'quiz');
  const [qx, qy] = await bodyPoint(page, 'quiz');
  await page.mouse.click(qx, qy);
  await expect(page.locator('.village-loading[data-loading="loading"]')).toBeVisible({ timeout: 2000 });
  const d = (await village(page)).doors.quiz as number[];
  const p = (await village(page)).player;
  expect(Math.hypot(p.x - d[0]!, p.z - d[1]!)).toBeLessThan(0.5);
  await expect(page).toHaveURL(/ai-la-trieu-phu$/, { timeout: 10_000 });
});
