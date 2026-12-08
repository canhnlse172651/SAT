/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-13] TC-143 360×640, Pinyin on, Nghĩa off: at every turn of the 5 stages bubble + 3 options visible without scrolling; sizes, targets, contrast', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: { width: 360, height: 640 } });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await setOption(page, 'Pinyin', true);
  await setOption(page, 'Nghĩa', false);
  const problems: string[] = [];
  let turns = 0;
  let skippedBubble = 0;
  for (let s = 1; s <= 5; s++) {
    await waitPhase(page, ['await'], 90_000);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage'], 30_000);
    let last = -1;

    for (let i = 0; i < 400; i++) {
      const st = await story(page);
      if (st.phase !== 'stage' || st.stage !== s) break;
      if (await page.getByText(new RegExp(`^Đã xong chặng ${s}/5`)).isVisible().catch(() => false)) break;
      if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
      if ((await page.locator('.conv-option[data-state="open"]').count()) === 3 && st.turn !== last) {
        last = st.turn;
        turns++;
        await page.waitForTimeout(400);
        const m = await page.evaluate(() => {
          const vw = innerWidth;
          const vh = innerHeight;
          const inView = (e: Element | null) => {
            if (!e) return false;
            const r = e.getBoundingClientRect();
            return r.width > 0 && r.top >= -0.5 && r.left >= -0.5 && r.bottom <= vh + 0.5 && r.right <= vw + 0.5;
          };
          const px = (e: Element | null) => (e ? parseFloat(getComputedStyle(e).fontSize) : 0);
          const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
          const lum = (c: number[]) => {
            const f = (v: number) => {
              const s = v / 255;
              return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
            };
            return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
          };
          const bubble = document.querySelector('.story-bubble');
          const bb = bubble ? rgb(getComputedStyle(bubble).backgroundColor) : [];
          const alpha = bb.length === 4 ? bb[3]! : bb.length === 3 ? 1 : 0;
          const han = bubble?.querySelector('.story-line__han') ?? null;
          const fg = han ? rgb(getComputedStyle(han).color) : [0, 0, 0];
          const l1 = lum(fg);
          const l2 = bb.length >= 3 ? lum(bb) : 1;
          const contrast = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          const opts = Array.from(document.querySelectorAll('.conv-option'));
          const targets = Array.from(document.querySelectorAll('.conv-option, .story-panel button, .story-bubble button, .conv-bar button'))
            .map((e) => e.getBoundingClientRect())
            .filter((r) => r.width > 0)
            .map((r) => [Math.round(r.width), Math.round(r.height)]);
          const panel = document.querySelector('.story-panel');
          return {
            other: !!bubble && (bubble as HTMLElement).dataset.speaker !== 'you' && !!bubble.querySelector('.story-line__han')?.textContent?.trim(),
            bubbleIn: inView(bubble),
            optsIn: opts.every(inView),
            panelScroll: panel ? panel.scrollHeight - panel.clientHeight : 0,
            hscroll: document.documentElement.scrollWidth - vw,
            han: px(han),
            py: px(bubble?.querySelector('.story-line__py') ?? null),
            optHan: Math.min(...opts.map((o) => px(o.querySelector('.conv-option__han')))),
            optPy: Math.min(...opts.map((o) => px(o.querySelector('.conv-option__py')))),
            small: targets.filter(([w, h]) => w! < 44 || h! < 44),
            alpha,
            contrast,
          };
        });
        const tag = `stage ${s} turn ${st.turn}`;
        // test case (V26-97): at a turn where the HV speaks first (no line of the other character just before) only the 3 options are checked
        if (!m.other) skippedBubble++;
        if (m.other && !m.bubbleIn) problems.push(`${tag}: bubble not whole`);
        if (!m.optsIn) problems.push(`${tag}: options not all visible`);
        if (m.panelScroll > 1) problems.push(`${tag}: panel scrolls ${m.panelScroll}px`);
        if (m.hscroll > 0) problems.push(`${tag}: horizontal scroll`);
        if (m.other && m.han < 20) problems.push(`${tag}: bubble hanzi ${m.han}px`);
        if (m.other && m.py < 13) problems.push(`${tag}: bubble pinyin ${m.py}px`);
        if (m.optHan < 20) problems.push(`${tag}: option hanzi ${m.optHan}px`);
        if (m.optPy < 13) problems.push(`${tag}: option pinyin ${m.optPy}px`);
        if (m.small.length) problems.push(`${tag}: targets < 44 px ${JSON.stringify(m.small)}`);
        if (m.other && m.alpha < 0.95) problems.push(`${tag}: bubble opacity ${m.alpha}`);
        if (m.other && m.contrast < 4.5) problems.push(`${tag}: bubble contrast ${m.contrast.toFixed(2)}`);
        if (turns === 1) await evidence(page, 'TC-143', 1);
        await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
      }
      await page.waitForTimeout(150);
    }
  }
  console.log('[TC-143] turns', turns, 'HV-first turns (bubble not checked)', skippedBubble, 'problems', JSON.stringify(problems, null, 1));
  await evidence(page, 'TC-143', 2);
  expect(turns).toBeGreaterThan(10);
  expect(problems).toEqual([]);
});
