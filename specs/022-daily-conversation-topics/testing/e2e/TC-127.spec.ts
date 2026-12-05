/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const anim = (sel: string) => `Array.from(document.querySelectorAll('${sel}')).map((e) => { const c = getComputedStyle(e); return { a: c.animationName, ad: c.animationDuration, td: c.transitionDuration }; })`;

test('[022:AC-21.4] TC-127 reduced motion: still, the chibi arrives at once, scripted moves jump, no animations, everything works', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.waitForTimeout(800);
  expect((await story(page)).still, 'still = true').toBe(true);
  const y0 = (await anchors(page)).you;
  // 1. "Nói chuyện với Phục vụ": arrives at once (no walk frames)
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ' }).click();
  const pos: any[] = [];
  for (let i = 0; i < 12; i++) {
    pos.push((await anchors(page)).you);
    await page.waitForTimeout(60);
  }
  const distinct = pos.filter((p, i) => i === 0 || Math.hypot(p.x - pos[i - 1].x, p.y - pos[i - 1].y) > 1).length;
  console.log('[TC-127] walk positions', distinct, JSON.stringify(y0), JSON.stringify(pos[pos.length - 1]));
  expect(distinct, 'no walking frames').toBeLessThanOrEqual(2);
  await waitPhase(page, ['stage'], 5000);
  // no animations on bubbles, markers, panel
  await expect(page.locator('.story-bubble')).toBeVisible({ timeout: 15_000 });
  const styles = await page.evaluate((src) => eval(src), anim('.story-bubble, .story-marker, .story-panel, .conv-option, .story-arrow'));
  console.log('[TC-127] styles', JSON.stringify(styles));
  for (const s of styles as any[]) {
    expect(s.a === 'none' || /^0s/.test(s.ad), 'no animation').toBe(true);
    expect(s.td.split(',').every((d: string) => parseFloat(d) <= 0.01), `no transition ${s.td}`).toBe(true);
  }
  await evidence(page, 'TC-127', 1);
  await playStage(page);
  // 2. interlude: scripted moves at their end positions at once
  const seen: any[] = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 30_000) {
    const st = await story(page);
    seen.push({ p: st.phase, you: (await anchors(page)).you, w: (await anchors(page)).waiter });
    if (st.phase === 'await' && st.stage === 2) break;
    await page.waitForTimeout(80);
  }
  const moves = seen.filter((f, i) => i > 0 && Math.hypot(f.w.x - seen[i - 1].w.x, f.w.y - seen[i - 1].w.y) > 1).length;
  console.log('[TC-127] interlude frames', seen.length, 'waiter position changes', moves);
  expect(moves, 'the waiter jumps, no gliding').toBeLessThanOrEqual(3);
  expect((await story(page)).still).toBe(true);
  // everything still works: stage 2
  await playStage(page);
  await expect(page.getByText(/^Đã xong chặng 2\/5/).first()).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-127', 2);
});
