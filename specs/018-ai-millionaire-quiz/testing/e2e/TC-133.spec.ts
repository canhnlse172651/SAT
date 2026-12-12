import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, quizState, S25, stepChip } from './helpers';
import { recordClientEvents } from './ctx';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

async function run(fails: number, tag: string) {
  const { page } = await newHv({ balance: 100 });
  const events = recordClientEvents(page);
  const docs: number[] = [];
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame() && r.resourceType() === 'document') docs.push(Date.now());
  });
  const tries: { at: number; ok: boolean }[] = [];
  await page.route('**/studio-scene*', (r) => {
    const ok = tries.length >= fails;
    tries.push({ at: Date.now(), ok });
    return ok ? r.continue() : r.abort();
  });
  const t0 = Date.now();
  await page.goto(S25);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  const rulesMs = Date.now() - t0;
  const sceneAtRules = (await quizState(page)).scene;
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 10_000, intervals: [50] }).toBe('3d');
  const sceneMs = Date.now() - t0;
  const alerts = (await page.getByRole('alert').allInnerTexts()).filter((x) => x.trim());
  await page.waitForTimeout(1500);
  const r = {
    fails,
    rulesMs,
    sceneAtRules,
    sceneMs,
    fromFirstTry: tries.length ? sceneMs - (tries[0]!.at - t0) : -1,
    tries: tries.map((t) => `${t.at - t0}${t.ok ? 'ok' : 'x'}`),
    reloads: docs.length - 1,
    events: events.length,
    errors: await page.locator('[data-scene3d="error"]').count(),
    alerts,
  };
  console.log(tag, JSON.stringify(r));
  await evidence(page, 'TC-133', tag);
  return r;
}

test('[018:AC-14.11] [018:NFR-11] TC-133 Phần 3D lỗi 2 lần (rồi 1 lần) rồi tải được: thử lại ~0,5 / ~1,5 giây, trường quay hiện, không lỗi, không tải lại trang', async () => {
  const two = await run(2, 'loi-2');
  const one = await run(1, 'loi-1');
  for (const r of [two, one]) {
    expect(r.errors).toBe(0);
    expect(r.alerts).toEqual([]);
    expect(r.reloads, 'trang không tải lại').toBe(0);
    expect(r.events, '0 POST /api/client-events').toBe(0);
    expect(r.sceneAtRules, '"Thể lệ" hiện trước trường quay').toBe('loading');
  }
  // timing: 2 failures → the page's own retries after ~0,5 s and ~1,5 s (≈ 2 s of pauses); 1 failure → ≈ 0,5 s
  expect.soft(two.fromFirstTry, '2 lần lỗi: trường quay hiện sau ~2 giây thử lại (tính từ lần tải đầu)').toBeGreaterThanOrEqual(1800);
  expect(two.sceneMs).toBeLessThanOrEqual(8000);
  expect.soft(one.fromFirstTry, '1 lần lỗi: sau ~0,5 giây').toBeGreaterThanOrEqual(400);
  expect(one.sceneMs).toBeLessThanOrEqual(6000);
});
