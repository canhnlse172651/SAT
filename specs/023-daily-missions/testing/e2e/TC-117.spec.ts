import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, missionsButton, newHv, openMap, preset, today } from './helpers';

test.afterEach(closeOpened);

// V26-99: a lost context that does not come back → after 3 s the 3D error screen (019); the daily box is not taken as
// seen and shows at the next opening (AC-4.6, AC-4.7).
test('[023:AC-4.6] [023:AC-4.7] TC-117 context lost and never restored: "Đang tải lại hình…", then "Không tải được hình 3D" without 023 parts, one contextLost report, the box still unseen', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const events: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/client-events')) events.push(r.postData() ?? '');
  });
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], undefined, false);
  // 1. S26, "Tôi đã hiểu", the daily box shows — not closed
  await openMap(page, { keepBox: true });
  const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  await expect(box).toBeVisible({ timeout: 10_000 });
  // 2. lose the context, never restore it
  await page.locator('.village-map canvas').first().evaluate((c: HTMLCanvasElement) => {
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) throw new Error('no WEBGL_lose_context');
    ext.loseContext();
  });
  const lostAt = Date.now();
  await page.waitForTimeout(1200);
  await expect(page.getByText('Đang tải lại hình…')).toBeVisible();
  await evidence(page, 'TC-117', 1);
  // 3. after 3,5 s: the 3D error screen, nothing of 023
  const err = page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 4000 });
  console.log('error screen after', Date.now() - lostAt, 'ms');
  await page.waitForTimeout(Math.max(0, 3500 - (Date.now() - lostAt)));
  await expect(err.getByText('Không tải được hình 3D')).toBeVisible();
  await expect(err.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(missionsButton(page)).toHaveCount(0);
  await expect(box).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  await evidence(page, 'TC-117', 2);
  await page.waitForTimeout(1000);
  console.log('client events', events);
  expect(events).toHaveLength(1);
  const ev = JSON.parse(events[0]!);
  expect(ev).toMatchObject({ kind: 'scene3dError', screen: 'S26', reason: 'contextLost' });
  const name = (await page.evaluate(() => fetch('/api/session').then((r) => r.json()))).user.displayName as string;
  expect(events[0]).not.toContain(name);
  expect(events[0]).not.toMatch(/@/);
  // 4. the box is not taken as seen
  expect((await today(page)).boxSeen).toBe(false);
  // 5. "Về trang chủ", then S26 again: the box shows with the same 3 missions
  await err.getByRole('button', { name: 'Về trang chủ' }).click();
  await expect(page).not.toHaveURL(new RegExp(`${MAP}$`));
  await page.goto(MAP);
  await expect(page.locator('[data-village]').first()).toBeAttached({ timeout: 30_000 });
  await expect(box).toBeVisible({ timeout: 10_000 });
  await expect(box).toContainText('Hoàn thành chủ đề Khách sạn');
  await expect(box).toContainText('Cầu nguyện và cúng dường ở Chùa');
  await expect(box).toContainText('Chơi 1 lượt Chạy cùng chibi');
  await evidence(page, 'TC-117', 3);
});
