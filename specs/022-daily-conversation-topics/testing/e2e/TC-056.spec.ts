/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, historyText, newHv, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

/** Stages whose source is a situation (AC-11.2): topic → stage numbers. */
const SOURCED: Record<string, number[]> = {
  'khach-san': [1, 3, 5],
  'sieu-thi-cho': [1, 2, 3],
  'tra-sua-ca-phe': [1, 2, 3],
  'di-lai': [1, 2, 3],
  'benh-vien': [1, 2, 3],
  'ngan-hang-buu-dien': [1, 2, 3],
  'ga-tau-san-bay': [1, 2],
  'san-bay': [1],
};
const ALL = ['nha-hang', 'khach-san', 'sieu-thi-cho', 'tra-sua-ca-phe', 'di-lai', 'benh-vien', 'ngan-hang-buu-dien', 'ga-tau-san-bay', 'san-bay'];

test('[022:AC-11.2] [022:AC-11.3] TC-056 TC-057 every stage of the 9 stories: line / turn counts, 3 distinct options, own hints, prompts', async ({ browser }) => {
  test.setTimeout(3_600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const problems: string[] = [];
  const stats: string[] = [];
  for (const topic of ALL) {
    await page.goto(topic === 'nha-hang' ? '/giai-tri/nha-hang' : TOPIC(topic));
    await waitPhase(page, ['await']);
    await setOption(page, 'Nghĩa', true);
    await setOption(page, 'Tự động đọc', false);
    for (let s = 1; s <= 5; s++) {
      await waitPhase(page, ['await', 'finished', 'review'], 120_000);
      if ((await story(page)).phase !== 'await') break;
      const h0 = await historyText(page);
      const before = await page.locator('.story-history__line').count();
      await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
      await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
      await waitPhase(page, ['stage']);
      let turns = 0;
      let lastTurn = -1;
      for (let i = 0; i < 400; i++) {
        const st = await story(page);
        if (st.phase !== 'stage' || st.stage !== s) break;
        if (await page.getByText(new RegExp(`^Đã xong chặng ${s}/`)).isVisible().catch(() => false)) break;
        if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
        const opts = page.locator('.conv-option');
        const open = page.locator('.conv-option[data-state="open"]');
        if ((await open.count()) === 3 && st.turn !== lastTurn) {
          lastTurn = st.turn;
          turns++;
          const hans = (await opts.locator('.conv-option__han').allInnerTexts()).map((x) => x.trim());
          const where = `${topic} ${s}.${turns}`;
          if (new Set(hans).size !== 3) problems.push(`${where}: options not distinct ${hans}`);
          if ((await page.locator('.conv-option[data-right="true"]').count()) !== 1) problems.push(`${where}: right count`);
          for (const o of await opts.all()) {
            if (!(await o.locator('.conv-option__py').count())) problems.push(`${where}: option without pinyin`);
            if (!(await o.locator('.conv-option__vi').count())) problems.push(`${where}: option without meaning`);
          }
          // a turn that does not follow the other character's line has a prompt
          const bub = page.locator('.story-bubble');
          const who = (await bub.count()) ? await bub.first().getAttribute('data-speaker') : null;
          if ((!who || who === 'you') && !(await page.locator('.conv-prompt').isVisible().catch(() => false)))
            problems.push(`${where}: no prompt after ${who ?? 'nothing'}`);
          const right = (await page.locator('.conv-option[data-right="true"] .conv-option__han').innerText()).trim();
          const hints: string[] = [];
          for (let k = 0; k < 2; k++) {
            await page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first().click();
            const h = (await page.locator('.conv-hint .conv-hint__text').innerText().catch(() => '')).trim();
            if (!h) problems.push(`${where}: wrong option without hint`);
            if (h.includes(right)) problems.push(`${where}: hint copies the right reply`);
            hints.push(h);
          }
          if (hints[0] === hints[1]) problems.push(`${where}: the two hints are the same`);
          await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
          await page.waitForTimeout(150);
          continue;
        }
        await page.waitForTimeout(200);
      }
      const h1 = await historyText(page);
      const after = await page.locator('.story-history__line').count();
      // the context of this stage: the last context entry shown
      const ctx = (await page.locator('.story-history__context').last().innerText().catch(() => '')).trim();
      await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
      const lines = after - before;
      const sentences = ctx.split(/[.!?…](\s|$)/).filter((x) => x && x.trim().length > 2).length;
      stats.push(`${topic} ${s}: ${lines} lines, ${turns} turns, context ${sentences}`);
      if ((SOURCED[topic] ?? []).includes(s)) {
        if (lines < 6 || lines > 12) problems.push(`${topic} ${s}: ${lines} lines`);
        if (turns < 3 || turns > 6) problems.push(`${topic} ${s}: ${turns} turns`);
        if (sentences < 1 || sentences > 2) problems.push(`${topic} ${s}: context "${ctx}"`);
      }
      void h0;
      void h1;
      if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
    }
    await evidence(page, 'TC-056', topic);
  }
  console.log('[TC-056]', stats.join('\n'));
  console.log('[TC-057] problems', problems.join('\n'));
  expect(problems).toEqual([]);
});
