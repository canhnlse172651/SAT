/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, expectScene3dError, loseContext, newHv, openLobby, playButton, presetChunkReload, restoreContext, S24, wallet } from './helpers';

test.afterAll(closeOpened);

async function record(page: Page, status = 0) {
  const bodies: any[] = [];
  await page.route('**/api/client-events', (r) => {
    bodies.push(r.request().postDataJSON());
    return status ? r.fulfill({ status, contentType: 'application/json', body: '{"error":{"code":"X","message":"x","requestId":"qa"}}' }) : r.continue();
  });
  return bodies;
}
function checkBody(b: any, screen: string, reason: string, who: { id: string; name: string }) {
  expect(b.kind).toBe('scene3dError');
  expect(b.screen).toBe(screen);
  expect(b.reason).toBe(reason);
  for (const f of ['dpr', 'width', 'height', 'coarse', 'ua']) expect(b, f).toHaveProperty(f);
  expect(b.ua).toMatch(/^\S+ \S+( \S+)* \d+$/);
  expect(b.ua.length).toBeLessThan(40);
  const s = JSON.stringify(b);
  expect(s).not.toContain('Mozilla');
  expect(s).not.toContain('@');
  expect(s).not.toContain(who.id);
  expect(s).not.toContain(who.name);
}

test('[017:AC-12.18] TC-215 mỗi màn hình lỗi 3D gửi đúng một client-event, không có dữ liệu cá nhân', async ({ browser }) => {
  test.setTimeout(240_000);
  // (a) WebGL tắt, S24
  const a = await newHv(browser, { noWebGL: true });
  const ba = await record(a.page);
  await a.page.goto(S24);
  await expectScene3dError(a.page);
  await a.page.waitForTimeout(1500);
  console.log('(a)', JSON.stringify(ba));
  expect(ba.length).toBe(1);
  checkBody(ba[0], 'S24', 'noWebGL', a);
  // (b) S23, phần 3D không tải được (như TC-205)
  const b = await newHv(browser);
  await presetChunkReload(b.page);
  await b.page.route('**/runner-scene*.js', (r) => r.abort());
  const bb = await record(b.page);
  await openLobby(b.page);
  await playButton(b.page).click();
  await expectScene3dError(b.page, 20_000);
  await b.page.waitForTimeout(1500);
  console.log('(b)', JSON.stringify(bb));
  expect(bb.length).toBe(1);
  checkBody(bb[0], 'S23', 'chunk', b);
  // (c) S24, mất ngữ cảnh không khôi phục (như TC-186 bước 2)
  const c = await newHv(browser);
  await wallet(c.page, { balance: 1250 });
  const bc = await record(c.page);
  await c.page.goto(S24);
  await expect(c.page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await loseContext(c.page, '[data-booth]');
  await c.page.waitForTimeout(3500);
  await expectScene3dError(c.page, 3000);
  await c.page.waitForTimeout(1500);
  console.log('(c)', JSON.stringify(bc));
  expect(bc.length).toBe(1);
  checkBody(bc[0], 'S24', 'contextLost', c);
  await evidence(c.page, 'TC-215', 'c');
  // (d) như (a) nhưng client-events trả 500
  const d = await newHv(browser, { noWebGL: true });
  const bd = await record(d.page, 500);
  await d.page.goto(S24);
  await expectScene3dError(d.page);
  await d.page.waitForTimeout(1500);
  expect(bd.length).toBe(1);
  await expect(d.page.getByRole('alert').filter({ hasNotText: 'Không tải được hình 3D' }).filter({ hasNotText: 'Thiết bị hoặc kết nối mạng' })).toHaveCount(0);
  await expect(d.page.locator('.toast, [role="status"]').filter({ hasText: /\S/ })).toHaveCount(0);
  await evidence(d.page, 'TC-215', 'd');
  // (e) mất ngữ cảnh rồi khôi phục trong 1 giây (như TC-217): không có yêu cầu
  const e = await newHv(browser);
  await wallet(e.page, { balance: 1250 });
  const be = await record(e.page);
  await e.page.goto(S24);
  await expect(e.page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await loseContext(e.page, '[data-booth]');
  await e.page.waitForTimeout(1000);
  await restoreContext(e.page);
  await e.page.waitForTimeout(4000);
  await expect(e.page.locator('[data-scene3d="error"]')).toHaveCount(0);
  expect(be.length).toBe(0);
});
