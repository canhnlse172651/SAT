import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, api, badge, closeOpened, evidence, missionsButton, newHv, preset, sameHvOtherDevice, today } from './helpers';

test.afterEach(closeOpened);

const CHUNK = '**/assets/city-scene-*.js';

// V26-99: the 3D part of S26 is retried (0,5 s, 1,5 s), then the page reloads once, then the 3D error screen (AC-4.8).
test('[023:AC-4.8] TC-118 the S26 3D chunk fails: retried under "Đang tải Giải trí…" without any 023 box / panel; failing for good → one reload, the error screen, the box still unseen', async ({ browser }) => {
  test.setTimeout(240_000);
  const h = await newHv(browser, { viewport: DESKTOP });
  await preset(h.page, ['topic@nha-hang', 'lucky', 'quiz-1'], undefined, false);
  // "Tôi đã hiểu" of 020's rules box was chosen before
  await api(h.page, 'POST', '/api/city/rules');
  // 1. the first 2 loads of the chunk fail
  const reqs: number[] = [];
  await h.page.route(CHUNK, (r) => {
    reqs.push(Date.now());
    return reqs.length <= 2 ? r.abort() : r.continue();
  });
  let loads = 0;
  h.page.on('load', () => loads++);
  await h.page.goto(MAP);
  const loading = h.page.getByText('Đang tải Giải trí…');
  const box = h.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  const panel = h.page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  // 2. while the map is not there yet: boxSeen false
  let checked = false;
  let overlap = 0;
  let loadingSeen = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 30_000) {
    const v = await h.page.locator('[data-village]').first().getAttribute('data-village').catch(() => null);
    const drawn = !!v && !v.includes('"scene":"loading"');
    const isLoading = await loading.isVisible().catch(() => false);
    if (isLoading) {
      loadingSeen++;
      if ((await box.isVisible().catch(() => false)) || (await panel.isVisible().catch(() => false))) overlap++;
      if (!checked) {
        expect((await today(h.page)).boxSeen).toBe(false);
        checked = true;
        await evidence(h.page, 'TC-118', 'loading');
      }
    }
    if (drawn && !isLoading) break;
    await h.page.waitForTimeout(100);
  }
  console.log('requests', reqs.length, 'gaps', reqs.map((t, i) => (i ? t - reqs[i - 1]! : 0)).join(','), 'loading polls', loadingSeen, 'overlap', overlap, 'reloads', loads - 1);
  expect(reqs.length).toBe(3);
  expect(reqs[1]! - reqs[0]!).toBeGreaterThanOrEqual(450);
  expect(reqs[2]! - reqs[1]!).toBeGreaterThanOrEqual(1400);
  expect(loads, 'no reload in run 1').toBe(1);
  expect(checked, 'the loading screen was seen during the retries').toBe(true);
  expect(overlap, 'no 023 box / panel over the loading screen').toBe(0);
  // the map shows: "Nhiệm vụ", its badge and the daily box as usual
  await expect(missionsButton(h.page)).toBeVisible({ timeout: 30_000 });
  await expect(badge(h.page)).toHaveCount(1);
  await expect(box).toBeVisible({ timeout: 10_000 });
  await evidence(h.page, 'TC-118', 1);
  // 3. run 2 (a new tab of the same HV): every load of the chunk fails
  const w = await sameHvOtherDevice(browser, h.ctx, { viewport: DESKTOP });
  const reqs2: number[] = [];
  await w.page.route(CHUNK, (r) => {
    reqs2.push(Date.now());
    return r.abort();
  });
  const events: string[] = [];
  w.page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/client-events')) events.push(r.postData() ?? '');
  });
  let loads2 = 0;
  w.page.on('load', () => loads2++);
  await w.page.goto(MAP);
  const err = w.page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 40_000 });
  await expect(err.getByText('Không tải được hình 3D')).toBeVisible();
  await w.page.waitForTimeout(1500);
  console.log('run 2: requests', reqs2.length, 'loads', loads2, 'events', events);
  expect(loads2, 'the page reloaded exactly once').toBe(2);
  await expect(missionsButton(w.page)).toHaveCount(0);
  await expect(w.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
  await expect(w.page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  expect((await today(w.page)).boxSeen).toBe(false);
  expect(events).toHaveLength(1);
  expect(JSON.parse(events[0]!)).toMatchObject({ kind: 'scene3dError', screen: 'S26', reason: 'chunk' });
  await evidence(w.page, 'TC-118', 2);
});
