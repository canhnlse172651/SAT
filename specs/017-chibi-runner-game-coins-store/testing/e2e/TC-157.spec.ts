import { expect, test, type Page } from '@playwright/test';
import { closeOpened, gameState, isolatedHv, LOBBY, newPage, playButton, S24 } from './helpers';

test.afterAll(closeOpened);

/** QA 2026-12-04: the touch target is measured with document.elementFromPoint on a 44 × 44 px grid centred on each control. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const doc = document.scrollingElement!;
    const small: string[] = [];
    const vw = innerWidth;
    const vh = innerHeight;
    for (const el of document.querySelectorAll<HTMLElement>('button, a[href], input, select, [role="radio"], [role="switch"], [role="tab"]')) {
      if (el.closest('[aria-hidden="true"], .sr-only, [inert]')) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      let r = el.getBoundingClientRect();
      if (r.width <= 2 || r.height <= 2) continue; // not rendered / visually hidden
      el.scrollIntoView({ block: 'center', inline: 'center' });
      r = el.getBoundingClientRect();
      const label = el instanceof HTMLInputElement ? el.closest('label') ?? (el.id ? document.querySelector(`label[for="${el.id}"]`) : null) : null;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const miss: string[] = [];
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++) {
          const x = cx - 21.5 + (i * 43) / 4; // 5 × 5 points inside a 44 × 44 px square
          const y = cy - 21.5 + (j * 43) / 4;
          if (x < 0 || y < 0 || x >= vw || y >= vh) continue;
          const hit = document.elementFromPoint(x, y);
          const ok = !!hit && (hit === el || el.contains(hit) || (!!label && (hit === label || label.contains(hit))) || (hit instanceof HTMLLabelElement && hit.control === el));
          if (!ok) miss.push(`${Math.round(x - cx)},${Math.round(y - cy)}`);
        }
      if (miss.length) small.push(`${(el.getAttribute('aria-label') || el.textContent || `${el.tagName}.${el.className}`).trim().slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)} (${miss.length}/25 điểm ngoài)`);
    }
    scrollTo(0, 0);
    return { overflow: doc.scrollWidth - doc.clientWidth, small };
  });
}

// V26-96 / QA 2026-12-04: không còn S23 đơn giản; vùng chạm đo bằng elementFromPoint.
test('[017:NFR-7] TC-157 360 – 1920 px: không cuộn ngang, vùng chạm ≥ 44 px, chữ Hán ≥ 28 px / pinyin ≥ 18 px ở 360 px, ba cổng không che nhau', async ({ browser }) => {
  test.setTimeout(400_000);
  const h = await isolatedHv(browser);
  const cookies = await h.ctx.cookies();
  const out: Record<string, unknown> = {};
  const fails: string[] = [];
  for (const width of [360, 390, 430, 1024, 1920]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: width < 1000 ? 800 : 900 } });
    await ctx.addCookies(cookies);
    const r: Record<string, unknown> = {};
    await page.goto(LOBBY);
    await expect(playButton(page)).toBeVisible({ timeout: 30_000 });
    r.lobby = await measure(page);
    await page.goto(S24);
    await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
    r.store = await measure(page);
    // S23 3D (tới cổng câu 1)
    await page.goto(LOBBY);
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await playButton(page).click();
    for (let k = 0; k < 200 && !(await page.locator('[data-game-state]').count()); k++) {
      await page.waitForTimeout(100);
      await page.clock.runFor(16);
    }
    await page.clock.runFor(3000);
    for (let t = 0; t < 40 && !(await gameState(page))?.question; t++) await page.clock.runFor(500);
    await page.clock.runFor(3500);
    r.run3d = await measure(page);
    const fonts = await page.evaluate(() => {
      const px = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.getBoundingClientRect().width > 0).map((e) => parseFloat(getComputedStyle(e).fontSize));
      const gates = [...document.querySelectorAll<HTMLElement>('.gate-label')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getBoundingClientRect());
      let overlap = 0;
      for (let i = 0; i < gates.length; i++)
        for (let j = i + 1; j < gates.length; j++) {
          const a = gates[i]!, b = gates[j]!;
          if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlap++;
        }
      if (overlap) console.log(JSON.stringify(gates.map((g) => [Math.round(g.left), Math.round(g.top), Math.round(g.width), Math.round(g.height)])));
      return { rects: gates.map((g) => [Math.round(g.left), Math.round(g.top), Math.round(g.width), Math.round(g.height)]), han: px('.run-hud [lang="zh-Hans"], .gate-label[lang="zh-Hans"]'), py: px('.run-hud [lang="zh-Latn-pinyin"], .gate-label[lang="zh-Latn-pinyin"]'), gates: gates.length, overlap };
    });
    r.fonts = fonts;
    out[width] = r;
    for (const k of ['lobby', 'store', 'run3d'] as const) {
      const m = r[k] as { overflow: number; small: string[] };
      if (m.overflow > 0) fails.push(`${width} ${k} cuộn ngang ${m.overflow}px`);
      if (m.small.length) fails.push(`${width} ${k} vùng chạm < 44: ${m.small.join('; ')}`);
    }
    if (width === 360) {
      if (!fonts.han.length || Math.min(...fonts.han) < 28) fails.push(`360 chữ Hán ${JSON.stringify(fonts.han)}`);
      if (fonts.py.length && Math.min(...fonts.py) < 18) fails.push(`360 pinyin ${JSON.stringify(fonts.py)}`);
    }
    if (fonts.overlap) fails.push(`${width} cổng chồng ${fonts.overlap}`);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  console.log('fails', JSON.stringify(fails, null, 1));
  expect(fails).toEqual([]);
});
