/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-17.3] TC-106 every bubble inside the scene, width ≤ 90 % / 420 px, text not cut', async ({ browser }) => {
  test.setTimeout(240_000);
  const problems: string[] = [];
  for (const vp of [PHONE, DESKTOP]) {
    const { page, ctx } = await newHv(browser, { viewport: vp });
    await page.goto('/giai-tri/nha-hang');
    await waitPhase(page, ['await']);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage']);
    let n = 0;
    for (let i = 0; i < 300; i++) {
      const st = await story(page);
      if (st.phase !== 'stage' || st.stage !== 1) break;
      const r = await page.evaluate(() => {
        const b = document.querySelector<HTMLElement>('.story-bubble');
        const s = document.querySelector<HTMLElement>('.story-stage')!.getBoundingClientRect();
        const bar = document.querySelector<HTMLElement>('.story-bar')!.getBoundingClientRect();
        const panels = document.querySelectorAll<HTMLElement>('.story-panel');
        const p = panels[panels.length - 1]!.getBoundingClientRect();
        if (!b) return null;
        const r = b.getBoundingClientRect();
        const cut = Array.from(b.querySelectorAll<HTMLElement>('*')).some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible');
        return { l: r.left - s.left, t: r.top - s.top, r: s.right - r.right, b: s.bottom - r.bottom, w: r.width, sw: s.width, overBar: r.top < bar.bottom - 0.5, overPanel: r.bottom > p.top + 0.5, cut, han: b.querySelector('.story-line__han')?.textContent };
      });
      if (r) {
        n++;
        const max = r.sw < 1024 ? r.sw * 0.9 : 420;
        if (r.l < -0.5 || r.t < -0.5 || r.r < -0.5 || r.b < -0.5) problems.push(`${vp.width} ${r.han}: outside the scene ${JSON.stringify(r)}`);
        if (r.overBar || r.overPanel) problems.push(`${vp.width} ${r.han}: covers the bar / panel`);
        if (r.w > max + 0.5) problems.push(`${vp.width} ${r.han}: ${r.w} px wide`);
        if (r.cut) problems.push(`${vp.width} ${r.han}: text cut`);
      }
      const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
      if (await right.isVisible().catch(() => false)) await right.click();
      await page.waitForTimeout(200);
    }
    expect(n).toBeGreaterThan(5);
    await evidence(page, 'TC-106', vp.width);
    await ctx.close();
  }
  console.log('[TC-106]', [...new Set(problems)].join('\n'));
  expect([...new Set(problems)]).toEqual([]);
});
