/* eslint-disable @typescript-eslint/no-explicit-any */
// Shared checks of the "V26-58 is gone" cases (TC-175 – TC-191). Not a test file.
import { expect, type Page } from '@playwright/test';
import { story, waitPhase } from './helpers';

/** The V26-58 wording that must never show (spec 022 §7 "Mở đầu cuộc hội thoại", withdrawn by V26-59). */
export const V58_TEXT = [/Chọn việc bạn muốn làm/, /Làm thêm việc khác hoặc chào ra về/, /^Ra về$/, /还有别的事吗/];

export interface TurnSeen {
  stage: number;
  turn: number;
  rights: number;
  prompt: string;
  options: string[];
  branch: boolean;
}

/**
 * Plays every remaining stage of the open S31, answering right (after one wrong pick per turn when `wrong`); records at
 * each turn the number of right options, the prompt and the option texts; at each stage start the first bubble's speaker.
 */
export async function playAllRecording(page: Page, opts: { wrong?: boolean } = {}) {
  const turns: TurnSeen[] = [];
  const firstWho: string[] = [];
  const speakers: Record<number, Set<string>> = {};
  const hints: string[] = [];
  for (let k = 0; k < 6; k++) {
    await waitPhase(page, ['await', 'finished', 'review'], 90_000);
    if ((await story(page)).phase !== 'await') break;
    const s = (await story(page)).stage as number;
    speakers[s] = new Set();
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage'], 30_000);
    let last = -1;
    let first = true;
    for (let i = 0; i < 400; i++) {
      const st = await story(page);
      if (st.phase !== 'stage' || st.stage !== s) break;
      // one synchronous read of the page (locator reads would wait for an element that is gone)
      const snap = await page.evaluate(() => {
        const b = document.querySelector<HTMLElement>('.story-bubble');
        return {
          who: b?.dataset.speaker ?? '',
          name: (b?.querySelector('.story-line__who')?.textContent ?? '').trim(),
          open: document.querySelectorAll('.conv-option[data-state="open"]').length,
          rights: document.querySelectorAll('.conv-option[data-right="true"]').length,
          prompt: (document.querySelector('.conv-prompt')?.textContent ?? '').trim(),
          options: Array.from(document.querySelectorAll<HTMLElement>('.conv-option')).map((o) => o.innerText.replace(/\s+/g, ' ').trim()),
          branch: document.querySelectorAll('.conv-option[data-branch]').length > 0,
        };
      });
      if (snap.who) speakers[s]!.add(snap.who);
      if (first && snap.who && snap.who !== 'you') {
        firstWho.push(snap.name);
        first = false;
      }
      if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
      if (snap.open === 3 && st.turn !== last) {
        last = st.turn;
        turns.push({ stage: s, turn: st.turn, rights: snap.rights, prompt: snap.prompt, options: snap.options, branch: snap.branch });
        if (opts.wrong) {
          const m0 = (await story(page)).mistakes;
          await page.locator('.conv-option:not([data-right="true"])[data-state="open"]').first().click();
          await expect(page.locator('.conv-hint')).toBeVisible();
          hints.push((await page.locator('.conv-hint').innerText()).replace(/\s+/g, ' ').trim());
          expect((await story(page)).mistakes, 'a wrong pick counts one mistake').toBe(m0 + 1);
        }
        await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
      }
      await page.waitForTimeout(150);
    }
  }
  return { turns, firstWho, speakers, hints };
}

/** Every visible text of the page now matches none of the V26-58 wording. */
export async function noV58(page: Page) {
  const text = await page.locator('body').innerText();
  for (const re of V58_TEXT) for (const line of text.split('\n')) expect(re.test(line.trim()), `"${line.trim()}" is V26-58 wording`).toBe(false);
}
