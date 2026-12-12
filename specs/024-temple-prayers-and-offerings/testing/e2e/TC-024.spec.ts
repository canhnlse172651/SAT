import { type Page, expect, test } from '@playwright/test';
import { HD, MAP, api, clearBots, closeOpened, evidence, inHall, newHv, openTemple, panelButtons, sitOn, temple } from './helpers';

let hv: Awaited<ReturnType<typeof newHv>> | null = null;
test.afterEach(async () => {
  if (hv) await clearBots(hv.page);
  hv = null;
  await closeOpened();
});

const LEAVE = 'Ra sân chùa';

/** Step 4: only the keyboard — Tab from the top of the page until the focus comes back round; names inside the bottom panel. */
async function tabPanel(page: Page) {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const names: string[] = [];
  let first: string | null = null;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const n = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body) return null;
      return {
        id: `${e.tagName}|${e.className}|${e.getAttribute('aria-label') ?? ''}|${(e.textContent ?? '').trim()}`,
        name: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim(),
        inPanel: !!e.closest('.temple-panel'),
      };
    });
    if (!n) continue;
    if (first === n.id) break;
    first ??= n.id;
    if (n.inPanel) names.push(n.name);
  }
  return names;
}
async function leaveCount(page: Page) {
  return page.getByRole('button', { name: LEAVE, includeHidden: true }).count();
}

test('[024:AC-4.4] TC-024 the bottom panel never has "Ra sân chùa" — standing, kneeling or with every cushion taken; "Quay lại" leaves S32', async ({ browser }) => {
  test.setTimeout(180_000);
  hv = await newHv(browser, { viewport: HD });
  const { page } = hv;
  await clearBots(page);
  await openTemple(page);
  await inHall(page);
  // 1. Đứng (không ngồi): đọc mọi nút của bảng dưới (+ bước 4: bàn phím)
  const b1 = await panelButtons(page);
  const l1 = await leaveCount(page);
  const k1 = await tabPanel(page);
  await evidence(page, 'TC-024', 1);
  // 2. Ngồi vào một bồ đoàn: đọc mọi nút (+ bàn phím)
  await sitOn(page, 10);
  const b2 = await panelButtons(page);
  const l2 = await leaveCount(page);
  const k2 = await tabPanel(page);
  await evidence(page, 'TC-024', 2);
  // 3. "Đứng dậy"; 24 bot ngồi kín các bồ đoàn, chờ bảng dưới đổi: đọc mọi nút (+ bàn phím); xóa bot
  await page.getByRole('button', { name: 'Đứng dậy' }).click();
  await expect.poll(async () => (await temple(page)).you?.pose, { timeout: 10_000 }).not.toBe('kneel');
  await expect.poll(() => panelButtons(page), { timeout: 10_000 }).toEqual(['Ngồi vào bồ đoàn']);
  await api(page, 'POST', '/api/dev/temple/bots', { count: 24, seated: 24 });
  // run 2026-12-09-0532: the open page's panel never changed — the dev bots join already seated ('join' event only, no
  // 'sit'; temple-live.ts 'join' does not read player.seat). Kept red; the page is then re-opened (as TC-038 opens S32 with
  // the bots seated) so the rest of step 3 is still read. Rerun 2026-12-09-0601 (temple-live.ts applies player.seat on join):
  // the open page's panel changes at once, no re-open.
  const changed = await expect
    .poll(async () => (await panelButtons(page)).length, { timeout: 15_000 })
    .toBeGreaterThan(1)
    .then(() => true)
    .catch(() => false);
  expect.soft(changed, 'step 3: the bottom panel of the open S32 changes once the 24 bots sit').toBe(true);
  if (!changed) {
    await openTemple(page);
    await inHall(page);
  }
  await page.waitForTimeout(500);
  const b3 = await panelButtons(page);
  const sitOff = await page.locator('.temple-panel__buttons').getByRole('button', { name: 'Ngồi vào bồ đoàn' }).isDisabled();
  const l3 = await leaveCount(page);
  const k3 = await tabPanel(page);
  await evidence(page, 'TC-024', 3);
  await clearBots(page);
  // 5. Chọn "Quay lại"
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.locator('[data-screen="S26"]')).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-024', 5);
  console.log(JSON.stringify({ b1, b2, b3, sitOff, l1, l2, l3, k1, k2, k3 }));
  expect.soft(b1, 'step 1: exactly "Ngồi vào bồ đoàn"').toEqual(['Ngồi vào bồ đoàn']);
  expect.soft(b2, 'step 2: exactly the 4 buttons').toEqual(['Lạy Phật', 'Cầu nguyện', 'Cúng dường', 'Đứng dậy']);
  expect.soft([...b3].sort(), 'step 3: "Lạy Phật", "Cầu nguyện", "Cúng dường", "Ngồi vào bồ đoàn"').toEqual(['Lạy Phật', 'Cầu nguyện', 'Cúng dường', 'Ngồi vào bồ đoàn'].sort());
  expect.soft(sitOff, 'step 3: "Ngồi vào bồ đoàn" off').toBe(true);
  expect.soft([l1, l2, l3], 'steps 1 – 3: 0 buttons "Ra sân chùa"').toEqual([0, 0, 0]);
  for (const [i, k] of [k1, k2, k3].entries()) {
    expect.soft(k.length, `step 4 (at step ${i + 1}): the keyboard reaches the bottom panel`).toBeGreaterThan(0);
    expect.soft(k.filter((n) => n.includes(LEAVE)), `step 4 (at step ${i + 1}): no "Ra sân chùa"`).toEqual([]);
  }
});
