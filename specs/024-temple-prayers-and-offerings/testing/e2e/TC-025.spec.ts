import { type Page, expect, test } from '@playwright/test';
import { HD, api, clearBots, closeOpened, evidence, inHall, newHv, offerBox, openOffering, openPrayer, openTemple, panelLine, prayerBox, sitOn, temple } from './helpers';

let hv: Awaited<ReturnType<typeof newHv>> | null = null;
test.afterEach(async () => {
  if (hv) await clearBots(hv.page);
  hv = null;
  await closeOpened();
});

const INVITE = 'Vào chánh điện để lạy Phật, cầu nguyện và cúng dường.';
const OPEN_LINE = 'Chạm một bồ đoàn trống để ngồi xuống lạy Phật.';
const FULL_LINE = 'Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng.';

/** From the first script of the page on: every text ever put into the document (incl. the screen-reader live region). */
async function recordTexts(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __texts: string[] };
    w.__texts = [];
    const start = () => {
      new MutationObserver((ms) => {
        for (const m of ms) {
          if (m.type === 'characterData') w.__texts.push(m.target.textContent ?? '');
          for (const n of m.addedNodes) w.__texts.push(n.textContent ?? '');
          if (m.type === 'attributes' && m.target instanceof Element) w.__texts.push(m.target.getAttribute(m.attributeName!) ?? '');
        }
      }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title'] });
    };
    if (document.documentElement) start();
    else document.addEventListener('DOMContentLoaded', start);
  });
}
/** One reading: the whole text of the page (incl. hidden live regions), the accessibility tree and the record so far. */
async function read(page: Page, tag: string) {
  const r = await page.evaluate((invite) => {
    const w = window as unknown as { __texts?: string[] };
    return {
      body: (document.body.textContent ?? '').includes(invite),
      live: [...document.querySelectorAll('[aria-live], [role="status"], [role="alert"]')].some((e) => (e.textContent ?? '').includes(invite)),
      ever: (w.__texts ?? []).some((t) => t.includes(invite)),
      recorded: (w.__texts ?? []).length,
    };
  }, INVITE);
  const tree = (await page.locator('body').ariaSnapshot()).includes(INVITE);
  return { tag, ...r, tree };
}

test('[024:AC-4.5] TC-025 S32 never shows "Vào chánh điện để lạy Phật, cầu nguyện và cúng dường."; the opening line is that of AC-5.4 / AC-6.7', async ({ browser }) => {
  test.setTimeout(180_000);
  hv = await newHv(browser, { viewport: HD });
  const { page } = hv;
  await clearBots(page);
  await recordTexts(page);
  const reads: Awaited<ReturnType<typeof read>>[] = [];
  // 1. Mở S32, chờ khung cảnh sẵn sàng, đọc dòng đầu của bảng dưới và toàn bộ chữ của trang
  await openTemple(page);
  await inHall(page);
  const line1 = await panelLine(page);
  reads.push(await read(page, '1 opened'));
  await evidence(page, 'TC-025', 1);
  // 2. Ngồi vào bồ đoàn, "Lạy Phật", mở / đóng "Cầu nguyện" và "Cúng dường" (only while seated), "Đứng dậy" — đọc lại sau mỗi thao tác
  await sitOn(page, 8);
  reads.push(await read(page, '2 seated'));
  const bow = page.getByRole('button', { name: 'Lạy Phật' });
  await bow.click();
  await expect(bow).toBeDisabled({ timeout: 3000 }).catch(() => undefined);
  await expect(bow).toBeEnabled({ timeout: 15_000 });
  reads.push(await read(page, '2 bowed'));
  await openPrayer(page);
  reads.push(await read(page, '2 prayer open'));
  await page.keyboard.press('Escape');
  await expect(prayerBox(page)).toHaveCount(0);
  reads.push(await read(page, '2 prayer closed'));
  await openOffering(page);
  reads.push(await read(page, '2 offering open'));
  await page.keyboard.press('Escape');
  await expect(offerBox(page)).toHaveCount(0);
  reads.push(await read(page, '2 offering closed'));
  await page.getByRole('button', { name: 'Đứng dậy' }).click();
  await expect.poll(async () => (await temple(page)).you?.pose, { timeout: 10_000 }).not.toBe('kneel');
  await page.waitForTimeout(800);
  reads.push(await read(page, '2 stood up'));
  await evidence(page, 'TC-025', 2);
  // 3. 24 bot ngồi kín các bồ đoàn, đọc lại; xóa bot
  await api(page, 'POST', '/api/dev/temple/bots', { count: 24, seated: 24 });
  // run 2026-12-09-0532: the open page's line never changed — the dev bots join already seated ('join' event only, no
  // 'sit'; temple-live.ts 'join' does not read player.seat). Kept red; S32 is then re-opened (as TC-038) to read the line.
  // Rerun 2026-12-09-0601 (temple-live.ts applies player.seat on join): the open page's line changes at once, no re-open.
  const changed = await expect
    .poll(() => panelLine(page), { timeout: 15_000 })
    .toBe(FULL_LINE)
    .then(() => true)
    .catch(() => false);
  expect.soft(changed, 'step 3: the line of the open S32 changes once the 24 bots sit').toBe(true);
  if (!changed) {
    await openTemple(page);
    await inHall(page);
    await expect.poll(() => panelLine(page), { timeout: 15_000 }).toBe(FULL_LINE);
  }
  const line3 = await panelLine(page);
  reads.push(await read(page, '3 all taken'));
  await evidence(page, 'TC-025', 3);
  await clearBots(page);
  console.log(JSON.stringify({ line1, line3, reads }));
  expect.soft(line1, 'step 1: first line of the bottom panel').toBe(OPEN_LINE);
  expect.soft(line3, 'step 3: the line with every cushion taken').toBe(FULL_LINE);
  expect.soft(reads[0]!.recorded, 'the text record works').toBeGreaterThan(0);
  for (const r of reads) {
    expect.soft(r.body, `${r.tag}: the invitation line on the page`).toBe(false);
    expect.soft(r.live, `${r.tag}: the invitation line in a live region`).toBe(false);
    expect.soft(r.tree, `${r.tag}: the invitation line in the accessibility tree`).toBe(false);
    expect.soft(r.ever, `${r.tag}: the invitation line ever written into the page`).toBe(false);
  }
});
