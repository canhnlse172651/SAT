/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { clickAt, closeExtra, closeOpened, evidence, newHv, openMap, shotContrast, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const SIZES = [
  { width: 360, height: 640 },
  { width: 430, height: 932 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
];

async function measure(page: Page, where: string, problems: string[]) {
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight; };
    const box = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    const labels = [...document.querySelectorAll<HTMLElement>('.village-label[data-item]')].filter((el) => vis(el) && !el.hasAttribute('data-under-bar'));
    // the hit area of a name: points of a 44 × 44 square on its middle that land on the name itself
    const hit = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      let w = 0, h = 0;
      for (let d = -22; d <= 22; d += 2) {
        if (el.contains(document.elementFromPoint(cx + d, cy))) w += 2;
        if (el.contains(document.elementFromPoint(cx, cy + d))) h += 2;
      }
      return { w, h };
    };
    const buttons = [...document.querySelectorAll('.village button, .village [role=button], .village a[href]')].filter((el) => vis(el) && !el.closest('.village-label') && !el.closest('.village-guide') && !el.closest('[class*="city-tag"]'));
    const chrome = [...document.querySelectorAll('.village button, .village [role=button], .village a[href], .village [class*="balance"]')].filter((el) => vis(el) && !el.closest('.village-label') && !el.closest('[class*="city-tag"]'));
    return {
      scroll: document.documentElement.scrollWidth - innerWidth,
      labels: labels.map((el) => ({ id: el.dataset.item!, ...box(el), font: parseFloat(getComputedStyle(el.querySelector('.village-label__name') ?? el).fontSize), hit: hit(el) })),
      buttons: buttons.map((el) => ({ name: el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 24), ...box(el) })),
      chrome: chrome.map((el) => ({ name: el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 24), ...box(el) })),
    };
  });
  const ov = (a: any, b: any) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  if (m.scroll > 0) problems.push(`${where}: horizontal scroll ${m.scroll} px`);
  for (const b of m.buttons) if (b.w < 43.5 || b.h < 43.5) problems.push(`${where}: button "${b.name}" ${b.w.toFixed(0)}×${b.h.toFixed(0)}`);
  for (const l of m.labels) {
    if (l.font < 14) problems.push(`${where}: name ${l.id} ${l.font} px`);
    if (l.hit.w < 44 || l.hit.h < 44) problems.push(`${where}: name ${l.id} touch area ${l.hit.w}×${l.hit.h}`);
  }
  for (let i = 0; i < m.labels.length; i++) for (let j = i + 1; j < m.labels.length; j++) if (ov(m.labels[i], m.labels[j]) > 0) problems.push(`${where}: names ${m.labels[i]!.id} × ${m.labels[j]!.id}`);
  for (const l of m.labels) for (const c of m.chrome) if (ov(l, c) > 0) problems.push(`${where}: name ${l.id} over "${c.name}"`);
  // contrast of the names on the screenshot
  const shot = await page.screenshot();
  const rects = m.labels.map((l) => ({ x: Math.max(0, Math.round(l.x)), y: Math.max(0, Math.round(l.y)), w: Math.round(l.w), h: Math.round(l.h) })).filter((r) => r.x + r.w <= (page.viewportSize()!.width) && r.y + r.h <= page.viewportSize()!.height);
  const ratios = await shotContrast(page, shot, rects);
  ratios.forEach((r, i) => { if (r < 4.5) problems.push(`${where}: name ${m.labels[i]!.id} contrast ${r.toFixed(2)}`); });
  return m.labels.length;
}

for (const vp of SIZES) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:NFR-4] TC-058 no side scroll, 44 px touch areas, readable names, nothing over the corners (${tag})`, async ({ browser }) => {
    test.setTimeout(300000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const problems: string[] = [];
    let n = await measure(page, `${tag} 50 %`, problems);
    await evidence(page, 'TC-058', `${tag}-50`);
    for (let k = 0; k < 20 && (await village(page)).zoom > 0; k++) await clickAt(page, page.getByRole('button', { name: 'Thu nhỏ' }));
    n += await measure(page, `${tag} 0 %`, problems);
    await evidence(page, 'TC-058', `${tag}-0`);
    for (let k = 0; k < 30 && (await village(page)).zoom < 1; k++) await clickAt(page, page.getByRole('button', { name: 'Phóng to' }));
    n += await measure(page, `${tag} 100 %`, problems);
    await evidence(page, 'TC-058', `${tag}-100`);
    console.log(`[TC-058] ${tag}: ${n} names, ${problems.length} problems:`, [...new Set(problems.map((p) => p.replace(/^\S+ \S+ /, '')))].slice(0, 12).join(' | '));
    expect(problems).toEqual([]);
  });
}
