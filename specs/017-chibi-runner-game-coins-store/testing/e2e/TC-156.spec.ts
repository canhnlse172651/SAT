import { expect, test, type Page } from '@playwright/test';
import { closeOpened, contrastFails, evidence, LOBBY, MAP, newHv, openLobby, quietMap, S24, start3d, wallet } from './helpers';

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
  // Chế độ đơn giản chỉ bằng bàn phím (TC-106) + lang
  await page.clock.resume();
  await page.goto(LOBBY);
  await page.getByRole('radio', { name: 'Chế độ đơn giản', exact: true }).check();
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
  report.simpleContrast = await contrastFails(page, '.simple-run');
  report.simpleLang = await page.locator('.simple-run [lang]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('lang')))]);
  console.log(JSON.stringify(report, null, 1));
  const all = ['lobbyContrast', 'storeContrast', 'historyContrast', 'resultContrast', 'simpleContrast'].flatMap((k) => (report[k] as { fails: string[] }).fails);
  expect(all, 'tương phản < 4,5:1').toEqual([]);
  expect([...(report.lobbyTab as { issues: string[] }).issues, ...(report.storeTab as { issues: string[] }).issues]).toEqual([]);
  expect(canvasHidden).toBe(true);
  expect(lives).toMatch(/\d/);
  expect(hud).toMatch(/\d+ m/);
  for (const l of report.simpleLang as string[]) expect(['zh-Hans', 'zh-Latn-pinyin']).toContain(l);
  expect((report.simpleLang as string[]).length).toBeGreaterThan(0);
});
