/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, openMap3d, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

/** Text contrast of every visible text element inside `sel` against its first opaque background (≥ 0.9 alpha). */
async function contrast(page: Page, sel: string) {
  return page.evaluate((s) => {
    const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
    const lum = (c: number[]) => {
      const f = (v: number) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
    };
    const bgOf = (e: Element | null): number[] | null => {
      for (let n = e; n; n = n.parentElement) {
        const c = rgb(getComputedStyle(n).backgroundColor);
        if (c.length >= 3 && (c.length === 3 || c[3]! >= 0.9)) return c;
        if (n.classList.contains('story-stage')) return null;
      }
      return rgb(getComputedStyle(document.body).backgroundColor);
    };
    const out: { text: string; ratio: number }[] = [];
    for (const root of Array.from(document.querySelectorAll(s))) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const el = t.parentElement!;
        const txt = (t.textContent ?? '').trim();
        if (!txt) continue;
        const st = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (st.visibility !== 'visible' || r.width < 2 || r.height < 2 || el.closest('.sr-only')) continue;
        const bg = bgOf(el);
        if (!bg) continue;
        const fg = rgb(st.color);
        const a = fg[3] ?? 1;
        const mix = [0, 1, 2].map((k) => fg[k]! * a + bg[k]! * (1 - a));
        const l1 = lum(mix);
        const l2 = lum(bg);
        out.push({ text: txt.slice(0, 30), ratio: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) });
      }
    }
    return out;
  }, sel);
}

test('[022:NFR-5] TC-145 S31 contrast ≥ 4.5:1 (bubble, panel, menu, dialog, history, 2D); status not by colour only; the story by accessible names only', async ({ browser }) => {
  test.setTimeout(480_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'nha-hang', 5);
  const low: string[] = [];
  const check = async (where: string, sel: string) => {
    const r = await contrast(page, sel);
    expect(r.length, `${where}: text found`).toBeGreaterThan(0);
    for (const x of r) if (x.ratio < 4.5) low.push(`${where}: "${x.text}" ${x.ratio.toFixed(2)}`);
  };
  // 2. the story by accessible names only (Ngân hàng & bưu điện, 3 stages)
  await page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(page, ['await']);
  await check('bottom panel (await)', '.story-panel');
  for (let s = 1; s <= 3; s++) {
    await waitPhase(page, ['await'], 90_000);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage'], 30_000);
    let last = -1;
    for (let i = 0; i < 300; i++) {
      const st = await story(page);
      if (st.phase !== 'stage' || st.stage !== s) break;
      if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
      const opts = page.getByRole('button', { name: /^Phương án [123], / });
      if ((await opts.count()) === 3 && st.turn !== last && (await page.locator('.conv-option[data-state="open"]').count()) === 3) {
        last = st.turn;
        if (s === 1 && st.turn === 0) {
          await check('bubble', '.story-bubble');
          await check('bottom panel (turn)', '.story-panel');
        }
        for (let k = 0; k < 3; k++) {
          const o = opts.nth(k);
          if ((await o.getAttribute('data-right')) === 'true') {
            await o.click();
            break;
          }
        }
      }
      await page.waitForTimeout(150);
    }
  }
  await expect(page.getByRole('button', { name: 'Xem tổng kết' })).toBeVisible({ timeout: 30_000 });
  // history, menu, dialog
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  await check('history', '.story-history');
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await check('menu', '.story-menu__box');
  await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
  const dlg = page.getByRole('alertdialog');
  if (await dlg.isVisible().catch(() => false)) {
    await check('dialog', '[role="alertdialog"]');
    await page.getByRole('button', { name: 'Hủy' }).click();
  } else await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await expect(page.locator('.story-review')).toBeVisible();
  await check('review', '.story-review');
  await evidence(page, 'TC-145', 1);
  // status in words on the map (restaurant done today, bank done today, others not)
  await openMap3d(page);
  for (const id of ['conv1', 'conv7', 'conv3']) await expect(page.locator(`.village-label[data-item="${id}"] .village-label__count`)).toHaveText(/^Hôm nay \d\/\d$/);
  await expect(page.locator('.village-label[data-item="conv1"]')).toHaveAttribute('aria-label', /Hôm nay 5\/5/);
  // S31 of a finished story says "Đã hoàn thành" in words
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await', 'finished', 'review']);
  await expect(page.getByText(/Đã hoàn thành/).first()).toBeVisible();
  // the "Không tải được hình 3D" screen (V26-96)
  const d2 = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  await d2.page.goto('/giai-tri/nha-hang');
  await expect(d2.page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 30_000 });
  const page2 = d2.page;
  const r2 = await contrast(page2, '[data-scene3d="error"]');
  expect(r2.length, 'error screen texts measured').toBeGreaterThan(0);
  for (const x of r2) if (x.ratio < 4.5) low.push(`3D error: "${x.text}" ${x.ratio.toFixed(2)}`);
  await evidence(page2, 'TC-145', 2);
  console.log('[TC-145] low contrast', JSON.stringify(low, null, 1));
  expect(low).toEqual([]);
});
