import { expect, test } from '@playwright/test';
import { closeOpened, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:NFR-9] TC-083 no horizontal scroll, cells ≥ 44×44, Hanzi ≥ 18 px, pinyin ≥ 11 px, nothing cut / wrapped / overlapping, "Mua" in view at 360×640', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2);
  const problems: string[] = [];
  for (const vp of [{ width: 360, height: 640 }, { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(vp);
    await openLucky(page);
    const r = await page.evaluate(() => {
      const doc = document.scrollingElement!;
      const out: string[] = [];
      if (doc.scrollWidth > doc.clientWidth + 1) out.push(`page scrolls sideways ${doc.scrollWidth}>${doc.clientWidth}`);
      for (const c of document.querySelectorAll<HTMLElement>('.lucky-grid [data-n]')) {
        const n = c.dataset.n;
        const b = c.getBoundingClientRect();
        if (b.width < 44 || b.height < 44) out.push(`${n}: cell ${b.width.toFixed(1)}×${b.height.toFixed(1)}`);
        const han = c.querySelector<HTMLElement>('.lucky-num__han')!;
        const py = c.querySelector<HTMLElement>('.lucky-num__py')!;
        const hf = parseFloat(getComputedStyle(han).fontSize);
        const pf = parseFloat(getComputedStyle(py).fontSize);
        if (hf < 18) out.push(`${n}: Hanzi ${hf}px`);
        if (pf < 11) out.push(`${n}: pinyin ${pf}px`);
        for (const [k, e, f] of [['han', han, hf], ['py', py, pf]] as const) {
          const eb = e.getBoundingClientRect();
          if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) out.push(`${n}: ${k} cut`);
          if (eb.left < b.left - 0.5 || eb.right > b.right + 0.5) out.push(`${n}: ${k} outside the cell`);
          if (e.getClientRects().length > 1 || eb.height > f * 1.9) out.push(`${n}: ${k} wraps (${eb.height.toFixed(0)}px)`);
        }
        const hb = han.getBoundingClientRect();
        const pb = py.getBoundingClientRect();
        if (pb.top < hb.bottom - 1) out.push(`${n}: pinyin overlaps the Hanzi`);
      }
      return out;
    });
    problems.push(...r.map((x) => `${vp.width}×${vp.height} ${x}`));
    if (vp.width === 360) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(page.getByRole('button', { name: 'Mua', exact: true })).toBeInViewport();
    }
    await evidence(page, 'TC-083', `${vp.width}x${vp.height}`);
  }
  console.log(problems.slice(0, 30).join('\n'), problems.length);
  expect(problems).toEqual([]);
});
