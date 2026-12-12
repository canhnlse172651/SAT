import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newPage, newWorkspace, rulesThrough, S25, setWallet, stepChip, uid, voc30, btn } from './helpers';
import { loseStudio, recordClientEvents } from './ctx';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

const NAME = 'Trần Minh Anh';

test('[018:AC-14.9] TC-135 Mỗi lần màn hình lỗi 3D hiện: đúng một POST /api/client-events (S25, lý do, loại thiết bị rút gọn), không dữ liệu cá nhân', async () => {
  const w = await newWorkspace();
  await voc30(w.page);
  const email = `hv+${uid()}@sat.dev`;
  const s = await api<{ id: string }>(w.page, 'POST', '/api/students', { displayName: NAME, email });
  await api(w.page, 'POST', `/api/students/${s.id}/activate`);
  // (a) WebGL off
  const a = await newPage({ noWebGL: true });
  await api(a.page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  await setWallet(a.page, 100);
  const evA = recordClientEvents(a.page);
  const uaA = await a.page.evaluate(() => navigator.userAgent).catch(() => '');
  await a.page.goto(S25);
  await expect(a.page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 30_000 });
  await a.page.waitForTimeout(500);
  await a.page.setViewportSize({ width: 430, height: 932 });
  await a.page.waitForTimeout(2000);
  await expect(a.page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
  await evidence(a.page, 'TC-135', 'a');
  // (b) WebGL on: rules step 3, context lost, not restored
  const b = await newPage();
  await api(b.page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  const evB = recordClientEvents(b.page);
  const uaB = await b.page.evaluate(() => navigator.userAgent);
  await b.page.goto(S25);
  await expect(stepChip(b.page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await btn(b.page, 'Tiếp').click();
  await expect(stepChip(b.page)).toHaveText('Thể lệ · Bước 2/8');
  await btn(b.page, 'Tiếp').click();
  await expect(stepChip(b.page)).toHaveText('Thể lệ · Bước 3/8');
  await expect.poll(async () => JSON.parse((await b.page.locator('[data-quiz-state]').getAttribute('data-quiz-state')) ?? '{}').scene, { timeout: 30_000 }).toBe('3d');
  expect(await loseStudio(b.page)).toBe(true);
  const lostAt = Date.now();
  await expect(b.page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 10_000 });
  await b.page.waitForTimeout(3000);
  await evidence(b.page, 'TC-135', 'b');
  // 3.
  const bodies = [...evA, ...evB].map((e) => JSON.stringify(e.body));
  console.log('A', JSON.stringify(evA.map((e) => e.body)));
  console.log('B', JSON.stringify(evB.map((e) => ({ dt: e.at - lostAt, ...e.body }))));
  void rulesThrough;
  expect(evA.length, '(a) đúng 1 yêu cầu (đổi kích thước không gửi thêm)').toBe(1);
  expect(evA[0]!.body['screen']).toBe('S25');
  expect(evA[0]!.body['reason']).toBe('noWebGL');
  expect(evB.length, '(b) đúng 1 yêu cầu').toBe(1);
  expect(evB[0]!.body['reason']).toBe('contextLost');
  expect(evB[0]!.body['screen']).toBe('S25');
  const dt = evB[0]!.at - lostAt;
  expect(dt).toBeGreaterThanOrEqual(2500);
  expect(dt).toBeLessThanOrEqual(4500);
  for (const e of [...evA, ...evB]) {
    const body = e.body;
    expect(String(body['ua'])).toMatch(/^\S+ \S+ \d+$/);
    expect(typeof body['dpr']).toBe('number');
    expect(typeof body['width']).toBe('number');
    expect(typeof body['height']).toBe('number');
    expect(typeof body['coarse']).toBe('boolean');
  }
  for (const txt of bodies) {
    expect(txt).not.toContain(NAME);
    expect(txt).not.toContain('Trần');
    expect(txt).not.toContain(email);
    expect(txt).not.toContain('sat.dev');
    if (uaA) expect(txt).not.toContain(uaA);
    expect(txt).not.toContain(uaB);
    expect(txt).not.toMatch(/roundId|[0-9a-f]{24}/);
    expect(txt).not.toMatch(/[㐀-鿿]/);
  }
});
