import { expect, test, type Page } from '@playwright/test';
import { closeOpened, contrastFails, evidence, MAP, newHv, openLobby, quietMap, S24, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

/** Tabs through `max` stops: every focused control has a name and a visible focus outline. */
async function tabWalk(page: Page, max = 25) {
  const issues: string[] = [];
  const names: string[] = [];
  for (let k = 0; k < max; k++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body) return null;
      const cs = getComputedStyle(e);
      const by = (e.getAttribute('aria-labelledby') ?? '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
      const name = (e.getAttribute('aria-label') || by || (e as HTMLInputElement).labels?.[0]?.innerText || e.innerText || e.getAttribute('title') || '').trim();
      const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
      return { name: name || (e.id && document.querySelector(`label[for="${e.id}"]`)?.textContent) || '', ring, tag: e.tagName };
    });
    if (!f) continue;
    names.push(f.name);
    if (!f.name) issues.push(`${f.tag} không tên`);
    if (!f.ring) issues.push(`${f.name}: không thấy viền tiêu điểm`);
  }
  return { issues, names };
}

// V26-96: bước 3 = màn hình lỗi 3D của S24 (không còn Chế độ đơn giản).
test('[017:NFR-6] TC-156 trợ năng: bàn phím, tên đọc được, lang, tương phản, canvas aria-hidden, HUD dạng chữ', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const report: Record<string, unknown> = {};
  // sảnh trò chạy
  await openLobby(page);
  report.lobbyTab = await tabWalk(page);
  report.lobbyContrast = await contrastFails(page, '.lobby__panel');
  // S24
  await page.goto(S24);
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  report.storeTab = await tabWalk(page, 20);
  report.storeContrast = await contrastFails(page, 'main, body');
  await expect(page.locator('[data-booth] canvas').first()).toHaveAttribute('aria-hidden', 'true').catch(async () => {
    expect(await page.locator('[data-booth] canvas').first().evaluate((c) => !!c.closest('[aria-hidden="true"]'))).toBe(true);
  });
  // "Lịch sử xu"
  await quietMap(page);
  await page.goto(MAP);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  report.historyContrast = await contrastFails(page, '[role="dialog"]');
  // lượt 3D: canvas aria-hidden, mạng / xu / quãng đường dạng chữ
  await start3d(page);
  await page.clock.runFor(16_000);
  const canvasHidden = await page.locator('[data-testid="run-stage"] canvas').first().evaluate((c) => c.getAttribute('aria-hidden') === 'true' || !!c.closest('[aria-hidden="true"]'));
  const lives = await page.locator('.run-hud__lives').getAttribute('aria-label');
  const hud = await page.locator('.run-hud').innerText();
  report.hud = { canvasHidden, lives, hud };
  await evidence(page, 'TC-156', 1);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.clock.runFor(200);
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  await page.clock.runFor(300);
  report.resultContrast = await contrastFails(page, '.run-result');
  report.resultLang = await page.locator('.run-result [lang]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('lang')))]);
  await evidence(page, 'TC-156', 2);
  await page.clock.resume();
  // 3. WebGL tắt, S24 = màn hình lỗi 3D (V26-96): tiêu điểm ở tiêu đề, Tab tới "Về trang chủ", Enter
  const nw = await newHv(browser, { noWebGL: true });
  const p3 = nw.page;
  await p3.goto(S24);
  const err = p3.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 30_000 });
  await p3.waitForTimeout(500);
  const focused = await p3.evaluate(() => (document.activeElement as HTMLElement | null)?.innerText?.trim() ?? '');
  report.errorFocus = focused;
  report.errorContrast = await contrastFails(p3, '[data-scene3d="error"]');
  let home: { name: string; ring: boolean } | null = null;
  for (let k = 0; k < 15 && !home; k++) {
    await p3.keyboard.press('Tab');
    const f = await p3.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e) return null;
      const cs = getComputedStyle(e);
      return { name: (e.getAttribute('aria-label') || e.innerText || '').trim(), ring: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none' };
    });
    if (f?.name === 'Về trang chủ') home = f;
  }
  report.errorHome = home;
  await evidence(p3, 'TC-156', 3);
  console.log(JSON.stringify(report, null, 1));
  const all = ['lobbyContrast', 'storeContrast', 'historyContrast', 'resultContrast', 'errorContrast'].flatMap((k) => (report[k] as { fails: string[] }).fails);
  expect(all, 'tương phản < 4,5:1').toEqual([]);
  expect([...(report.lobbyTab as { issues: string[] }).issues, ...(report.storeTab as { issues: string[] }).issues]).toEqual([]);
  expect(canvasHidden).toBe(true);
  expect(lives).toMatch(/\d/);
  expect(hud).toMatch(/\d+ m/);
  for (const l of report.resultLang as string[]) expect(['zh-Hans', 'zh-Latn-pinyin']).toContain(l);
  expect((report.resultLang as string[]).length).toBeGreaterThan(0);
  expect(focused, 'tiêu điểm ở tiêu đề khi màn hình lỗi hiện').toBe('Không tải được hình 3D');
  expect(home, 'Tab tới "Về trang chủ"').not.toBeNull();
  expect(home!.ring, 'viền tiêu điểm "Về trang chủ"').toBe(true);
  await p3.keyboard.press('Enter');
  await expect(p3).toHaveURL(/\/hv$/, { timeout: 15_000 });
});
