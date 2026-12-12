import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, api, claim, closeOpened, evidence, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

/** Every response body the page receives from /api while `fn` runs. */
async function bodies(page: Page, fn: () => Promise<void>): Promise<string[]> {
  const out: string[] = [];
  const on = async (r: import('@playwright/test').Response) => {
    if (!r.url().includes('/api/')) return;
    out.push(`${r.url()} ${await r.text().catch(() => '')}`);
  };
  page.on('response', on);
  await fn();
  await page.waitForTimeout(1500);
  page.off('response', on);
  return out;
}

test('[023:AC-14.1] TC-070 HV B in the same city sees nothing of HV A\'s missions (chibi, player card, "Kênh chung", profiles); B\'s GET has only B\'s', async ({ browser }) => {
  test.setTimeout(180_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  await preset(a.page, ['topic@benh-vien', 'temple-pray', 'quiz-1'], [3, 1, 0]);
  expect((await claim(a.page, 'easy')).status).toBe(200);
  await openMap(a.page);
  const b = await newHv(browser, { viewport: DESKTOP });
  await preset(b.page, ['topic@san-bay', 'lucky', 'run-1']);
  const seen = await bodies(b.page, async () => {
    await openMap(b.page);
    // the player list and A's card
    await b.page.getByRole('button', { name: /^Đang online/ }).click();
    const list = b.page.getByRole('dialog').filter({ hasText: 'Người chơi online' });
    await expect(list).toBeVisible();
    const entry = list.getByText(a.name).first();
    if (await entry.isVisible().catch(() => false)) await entry.click();
    await b.page.waitForTimeout(800);
    await evidence(b.page, 'TC-070', 'card');
    await b.page.keyboard.press('Escape');
    await b.page.keyboard.press('Escape');
    // "Kênh chung"
    await b.page.getByRole('button', { name: /^Kênh chung/ }).first().click();
    await b.page.waitForTimeout(800);
    await evidence(b.page, 'TC-070', 'channel');
    // A's profile page (S12) and B's own S09 / S10
    await b.page.goto(`/hv/hoc-vien/${a.id}`);
    await b.page.waitForTimeout(1500);
    await b.page.goto('/hv/xep-hang');
    await b.page.waitForTimeout(1500);
    await b.page.goto('/hv/ho-so');
    await b.page.waitForTimeout(1500);
  });
  const leaks = seen.filter((s) => /topic@benh-vien|temple-pray|Bệnh viện & nhà thuốc"|"missions"/.test(s) && !s.includes('/api/missions/today'));
  console.log(`${seen.length} responses; leaks:`, leaks.map((l) => l.slice(0, 200)));
  expect(leaks).toEqual([]);
  const text = await b.page.locator('body').innerText();
  expect(text).not.toMatch(/Hoàn thành chủ đề Bệnh viện|Nhiệm vụ hằng ngày/);
  const tb = await api(b.page, 'GET', '/api/missions/today');
  expect(tb.missions.map((m: { id: string }) => m.id)).toEqual(['topic@san-bay', 'lucky', 'run-1']);
});
