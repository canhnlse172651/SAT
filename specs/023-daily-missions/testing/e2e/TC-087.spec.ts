import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openMap, openPanel, preset } from './helpers';

test.afterEach(closeOpened);

for (const vp of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 1024, height: 768 },
  { width: 1920, height: 1080 },
]) {
  test(`[023:NFR-8] TC-087 panel at ${vp.width}×${vp.height}: no sideways scroll, targets ≥ 44 px, nothing cut or overlapping; all rows + "Làm mới sau" without scrolling at 390×844 / 1024×768`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, { viewport: vp });
    await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
    await openMap(page);
    const panel = await openPanel(page);
    const m = await panel.evaluate((p) => {
      const r = (e: Element) => e.getBoundingClientRect();
      const pr = r(p);
      const buttons = Array.from(p.querySelectorAll('button')).map((b) => ({ n: b.getAttribute('aria-label') ?? (b as HTMLElement).innerText.trim(), w: r(b).width, h: r(b).height, box: r(b).toJSON() }));
      const cut = Array.from(p.querySelectorAll<HTMLElement>('p, span, h2')).filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').map((e) => e.className + ':' + e.innerText.slice(0, 30));
      const inView = (sel: string) => Array.from(p.querySelectorAll(sel)).every((e) => r(e).top >= pr.top - 1 && r(e).bottom <= pr.bottom + 1);
      return {
        docScroll: document.documentElement.scrollWidth > window.innerWidth,
        panelScroll: p.scrollWidth > p.clientWidth + 1,
        buttons,
        cut,
        rowsVisible: inView('.mission-row'),
        refreshVisible: inView('.missions-panel__refresh'),
      };
    });
    console.log(vp.width, JSON.stringify({ ...m, buttons: m.buttons.map((b) => `${b.n} ${Math.round(b.w)}×${Math.round(b.h)}`) }));
    expect(m.docScroll).toBe(false);
    expect(m.panelScroll).toBe(false);
    for (const b of m.buttons) {
      expect(b.w, b.n).toBeGreaterThanOrEqual(44);
      expect(b.h, b.n).toBeGreaterThanOrEqual(44);
    }
    for (let i = 0; i < m.buttons.length; i++)
      for (let j = i + 1; j < m.buttons.length; j++) {
        const a = m.buttons[i]!.box;
        const c = m.buttons[j]!.box;
        const overlap = !(a.x + a.width <= c.x || c.x + c.width <= a.x || a.y + a.height <= c.y || c.y + c.height <= a.y);
        expect(overlap, `${m.buttons[i]!.n} / ${m.buttons[j]!.n}`).toBe(false);
      }
    expect(m.cut).toEqual([]);
    if ((vp.width === 390 && vp.height === 844) || (vp.width === 1024 && vp.height === 768)) {
      expect(m.rowsVisible, 'all rows visible without scrolling').toBe(true);
      expect(m.refreshVisible, '"Làm mới sau" visible without scrolling').toBe(true);
    }
    await evidence(page, 'TC-087', `${vp.width}x${vp.height}`);
  });
}
