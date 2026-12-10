// Layout: full screen below 1024 px, centred dialog from 1024 px; the preview stays visible while scrolling; no horizontal
// scroll 360 – 1920 px; touch targets ≥ 44 × 44 px.
import { type Page, expect, test } from '@playwright/test';
import { S10, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import { ALL34, body, drawn, openBtn, preview, previewImg, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** The dialog's scrolling element. */
const scroller = (page: Page) =>
  wardrobe(page).evaluateHandle((d) => {
    const all = [d, ...d.querySelectorAll<HTMLElement>('*')] as HTMLElement[];
    return all.find((e) => e.scrollHeight > e.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) ?? d;
  });

/** Waits for the dialog's entrance animations (overlay-rise, scrim fade; not infinite loops) to end before measuring. */
const settled = (page: Page) =>
  wardrobe(page).evaluate((d) => {
    const nodes = [d, ...d.querySelectorAll('*'), d.closest('.overlay')].filter(Boolean) as Element[];
    return Promise.all(
      nodes
        .flatMap((n) => n.getAnimations())
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    );
  });

test('[011:AC-16.17] [011:NFR-10] TC-064 dialog layout per width, preview always visible, no horizontal scroll, targets ≥ 44 px', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: { width: 390, height: 844 } });
  await saveFigure(page, body('male'));
  await own(page, ALL34);
  const small: string[] = [];
  // 1 – 2. 390, 1023, 1024, 1280: full screen vs centred; scroll "Cơ bản" and "Trang bị của tôi" to the end
  for (const width of [390, 1023, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(S10);
    await openBtn(page).click();
    await drawn(preview(page));
    await settled(page);
    const b = (await wardrobe(page).boundingBox())!;
    console.log(`[TC-064] ${width}: dialog box`, JSON.stringify(b));
    if (width < 1024) {
      expect(Math.round(b.x), `${width}: full screen`).toBe(0);
      expect(Math.round(b.y)).toBe(0);
      expect(Math.round(b.width)).toBe(width);
      expect(Math.round(b.height)).toBe(800);
    } else {
      expect(b.width, `${width}: a dialog`).toBeLessThan(width - 100);
      expect(Math.abs(b.x + b.width / 2 - width / 2), `${width}: centred horizontally`).toBeLessThanOrEqual(2);
      expect(Math.abs(b.y + b.height / 2 - 400), `${width}: centred vertically`).toBeLessThanOrEqual(2);
    }
    const sc = await scroller(page);
    for (const part of ['Cơ bản', 'Trang bị của tôi']) {
      const region = wardrobe(page).getByRole('region', { name: part });
      await sc.evaluate((e, y) => (e as HTMLElement).scrollTo(0, y), await region.evaluate((r) => (r as HTMLElement).offsetTop + (r as HTMLElement).offsetHeight));
      await page.waitForTimeout(300);
      const p = (await previewImg(page).boundingBox())!;
      expect(p.height, `${width} ${part}: preview has a size`).toBeGreaterThan(80);
      expect(p.y, `${width} ${part}: preview in the upper part of the dialog`).toBeGreaterThanOrEqual(b.y - 1);
      expect(p.y + p.height / 2, `${width} ${part}: preview in the upper part`).toBeLessThan(b.y + b.height / 2);
      const hit = await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('.fg-modal__preview'), [p.x + p.width / 2, p.y + p.height / 2]);
      expect(hit, `${width} ${part}: preview not covered`).toBe(true);
    }
    await sc.evaluate((e) => (e as HTMLElement).scrollTo(0, 1e6));
    await page.waitForTimeout(300);
    await evidence(page, 'TC-064', `${width}-end`);
    // touch targets in the dialog
    const targets = await wardrobe(page).evaluate((d) =>
      [...d.querySelectorAll<HTMLElement>('button, .fg-chip, .fg-swatch')].map((e) => {
        const r = e.getBoundingClientRect();
        return { name: e.getAttribute('aria-label') ?? e.textContent?.trim() ?? e.querySelector('input')?.getAttribute('aria-label') ?? '', w: r.width, h: r.height, cls: e.className };
      }),
    );
    for (const t of targets) if (t.w < 44 || t.h < 44) small.push(`${width} ${t.cls} "${t.name}" ${Math.round(t.w)}×${Math.round(t.h)}`);
    await page.keyboard.press('Escape');
  }
  // 3. no horizontal scroll on S10 and in the dialog at 360 – 1920 px
  const wide: string[] = [];
  for (const width of [360, 390, 430, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(S10);
    await expect(openBtn(page)).toBeEnabled();
    const doc = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    if (doc[0]! > doc[1]!) wide.push(`${width} S10 ${doc}`);
    await openBtn(page).click();
    await drawn(preview(page));
    await settled(page);
    const over = await wardrobe(page).evaluate((d) =>
      [d, ...d.querySelectorAll<HTMLElement>('*')].filter((e) => (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowX)).map((e) => (e as HTMLElement).className),
    );
    const doc2 = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    if (over.length) wide.push(`${width} dialog ${over}`);
    if (doc2[0]! > doc2[1]!) wide.push(`${width} page with dialog ${doc2}`);
    await page.keyboard.press('Escape');
  }
  console.log('[TC-064] horizontal scroll', wide);
  console.log('[TC-064] targets < 44 px', small);
  expect(wide, 'no horizontal scroll').toEqual([]);
  expect(small, 'every touch target ≥ 44 × 44 px').toEqual([]);
});

