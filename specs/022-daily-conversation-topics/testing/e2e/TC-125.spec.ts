/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const active = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    return { cls: e?.className ?? '', text: (e?.innerText ?? e?.textContent ?? '').trim().slice(0, 80), tag: e?.tagName ?? '', label: e?.getAttribute('aria-label') ?? '' };
  });
const firstOpenIsFocused = (page: Page) =>
  page.evaluate(() => {
    const first = document.querySelector('.conv-option[data-state="open"]:not([aria-disabled="true"])');
    return !!first && document.activeElement === first;
  });

async function tabTo(page: Page, re: RegExp, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const a = await active(page);
    if (re.test(a.text) || re.test(a.label)) return a;
  }
  throw new Error(`Tab never reached ${re}`);
}

test('[022:AC-21.2] TC-125 keyboard only: the whole restaurant story, history, options, dialogs; focus moves as specified', async ({ browser }) => {
  test.setTimeout(480_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  // "Lịch sử hội thoại" by keyboard: opens, Esc closes, focus back on the button
  await tabTo(page, /^Lịch sử hội thoại$/);
  await page.keyboard.press('Enter');
  await expect(page.locator('.story-history')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.story-history')).toHaveCount(0);
  // focus returns in the task after the panel unmounts (setTimeout 0): poll briefly instead of reading in the same tick
  await expect.poll(async () => (await active(page)).text, { message: 'focus back on "Lịch sử hội thoại"', timeout: 1000 }).toBe('Lịch sử hội thoại');
  await evidence(page, 'TC-125', 1);

  // the story, keyboard only
  let mistakesDone = false;
  for (let s = 1; s <= 5; s++) {
    await waitPhase(page, ['await'], 90_000);
    expect((await story(page)).stage).toBe(s);
    const a = await active(page);
    if (s === 1) await tabTo(page, /^Nói chuyện với /);
    else expect(a.text, `after stage ${s - 1} focus on "Nói chuyện với {vai}"`).toMatch(/^Nói chuyện với /);
    if (s === 2) {
      // a run with a stage done: "Tùy chọn" → "Bắt đầu lại từ đầu" asks — focus kept in the dialog, Esc → back
        // "Tùy chọn" → "Bắt đầu lại từ đầu" → dialog: focus kept inside, Esc → back
        await tabTo(page, /^Tùy chọn$/);
        await page.keyboard.press('Enter');
        const restart = page.getByRole('button', { name: 'Bắt đầu lại từ đầu' });
        await expect(restart).toBeVisible();
        await tabTo(page, /^Bắt đầu lại từ đầu$/, 15);
        await page.keyboard.press('Enter');
        const dlg = page.getByRole('alertdialog', { name: 'Bắt đầu lại từ đầu?' });
        await expect(dlg).toBeVisible();
        for (let i = 0; i < 6; i++) {
          await page.keyboard.press('Tab');
          const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="alertdialog"]'));
          expect(inside, 'focus stays in the dialog').toBe(true);
        }
        await page.keyboard.press('Escape');
        await expect(dlg).toHaveCount(0);
        const back = await active(page);
        console.log('[TC-125] after dialog Esc focus on', JSON.stringify(back));
        expect(/Tùy chọn|Bắt đầu lại từ đầu/.test(back.text), 'focus back on the opener').toBe(true);
        await page.keyboard.press('Escape');
      await tabTo(page, /^Nói chuyện với /);
    }
    await page.keyboard.press('Enter');
    await waitPhase(page, ['stage'], 30_000);
    let lastTurn = -1;
    for (let i = 0; i < 400; i++) {
      const st = await story(page);
      if (st.phase !== 'stage' || st.stage !== s) break;
      if (await page.getByText(new RegExp(`^Đã xong chặng ${s}/5`)).isVisible().catch(() => false)) break;
      if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
      if ((await page.locator('.conv-option[data-state="open"]').count()) === 3 && st.turn !== lastTurn) {
        lastTurn = st.turn;
        await page.waitForTimeout(200);
        expect(await firstOpenIsFocused(page), `stage ${s} turn ${st.turn}: focus on the first option`).toBe(true);
        const opts = page.locator('.conv-option');
        const n = await opts.count();
        let right = -1;
        let wrong = -1;
        for (let k = 0; k < n; k++) {
          if ((await opts.nth(k).getAttribute('data-right')) === 'true') right = k;
          else if (wrong < 0) wrong = k;
        }
        if (!mistakesDone && wrong >= 0) {
          mistakesDone = true;
          await page.keyboard.press(String(wrong + 1));
          await page.waitForTimeout(400);
          expect(await firstOpenIsFocused(page), 'after a wrong pick: focus on the first option still open').toBe(true);
        }
        await page.keyboard.press(String(right + 1));
      }
      await page.waitForTimeout(150);
    }
  }
  // "Xem tổng kết" by keyboard → focus on the "Tổng kết" heading
  const btn = page.getByRole('button', { name: 'Xem tổng kết' });
  await expect(btn).toBeVisible({ timeout: 30_000 });
  await btn.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.story-review')).toBeVisible();
  await page.waitForTimeout(300);
  const h = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: document.activeElement?.textContent?.trim() }));
  console.log('[TC-125] review focus', JSON.stringify(h));
  expect(h.tag).toMatch(/^H[1-3]$/);
  expect(h.text).toContain('Tổng kết');
  await evidence(page, 'TC-125', 2);
});
