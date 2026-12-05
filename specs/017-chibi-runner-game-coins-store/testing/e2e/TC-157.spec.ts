import { expect, test, type Page } from '@playwright/test';
import { closeOpened, gameState, isolatedHv, LOBBY, newPage, playButton, S24 } from './helpers';

test.afterAll(closeOpened);

async function measure(page: Page) {
  return page.evaluate(() => {
    const doc = document.scrollingElement!;
    const small: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('button, a[href], input, select, [role="radio"], [role="switch"], [role="tab"]')) {
      // a native radio / checkbox inside its <label>: the touch target is the label
      const target = el instanceof HTMLInputElement && el.closest('label') ? el.closest('label')! : el;
      const r = target.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || el.closest('[aria-hidden="true"], .sr-only')) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      if (r.width < 44 || r.height < 44) small.push(`${(el.getAttribute('aria-label') || target.textContent || `${el.tagName}.${el.className}`).trim().slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    return { overflow: doc.scrollWidth - doc.clientWidth, small };
  });
}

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
    await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', /ready|2d/, { timeout: 30_000 });
    r.store = await measure(page);
    // S23 đơn giản
    await page.goto(LOBBY);
    await page.getByRole('radio', { name: 'Chế độ đơn giản', exact: true }).check();
    await playButton(page).click();
    await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
    r.simple = await measure(page);
    // S23 3D (tới cổng câu 1)
    await page.goto(LOBBY);
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await page.getByRole('radio', { name: '3D', exact: true }).check();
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
    for (const k of ['lobby', 'store', 'simple', 'run3d'] as const) {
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
