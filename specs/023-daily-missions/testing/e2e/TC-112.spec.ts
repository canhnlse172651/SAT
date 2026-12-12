import { expect, test } from '@playwright/test';
import { contrast, over } from './a11y';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-7.5] TC-112 panel rows: one rounded block, thin separators, 44 px icon tiles per slot, round "Đóng", green "Nhận thưởng" with dark text, dark "Đi tới", text ≥ 4,5:1', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(page);
  const panel = await openPanel(page);
  const s = await panel.evaluate((e) => {
    const cs = (x: Element) => getComputedStyle(x);
    const list = e.querySelector('.missions-list')!;
    const rows = Array.from(e.querySelectorAll('.mission-row'));
    const icons = Array.from(e.querySelectorAll<HTMLElement>('.mission-row__icon')).map((i) => ({ w: i.getBoundingClientRect().width, h: i.getBoundingClientRect().height, bg: cs(i).backgroundColor }));
    const close = e.querySelector('button[aria-label="Đóng"]')!;
    const btn = (t: string) => Array.from(e.querySelectorAll('button')).find((x) => (x as HTMLElement).innerText.trim() === t)!;
    const texts = Array.from(e.querySelectorAll<HTMLElement>('.mission-row__name, .mission-row__desc, .mission-row__tier, .mission-row__count, .mission-row__state, .missions-panel__refresh, .missions-panel__note, .missions-panel__title, .missions-panel__date')).map((x) => ({ c: x.className.split(' ')[0], fg: cs(x).color }));
    return {
      frame: cs(e).backgroundColor, listRadius: parseFloat(cs(list).borderRadius), listBg: cs(list).backgroundColor,
      rows: rows.length, seps: Array.from(e.querySelectorAll(".missions-list > li + li")).map((x) => `${cs(x).backgroundImage} | ${cs(x).backgroundSize}`), icons,
      close: { w: close.getBoundingClientRect().width, h: close.getBoundingClientRect().height, radius: cs(close).borderRadius, top: close.getBoundingClientRect().top - e.getBoundingClientRect().top },
      claim: { bg: cs(btn('Nhận thưởng')).backgroundColor, fg: cs(btn('Nhận thưởng')).color },
      goTo: { bg: cs(btn('Đi tới')).backgroundColor, fg: cs(btn('Đi tới')).color },
      texts,
    };
  });
  console.log(JSON.stringify(s));
  expect(s.rows).toBe(4);
  expect(s.listRadius).toBeGreaterThan(0);
  for (const sep of s.seps) expect(sep, 'thin separator: a 1 px line').toMatch(/linear-gradient.* [|] .* 1px$/);
  expect(s.icons).toHaveLength(4);
  for (const i of s.icons) expect([Math.round(i.w), Math.round(i.h)]).toEqual([44, 44]);
  expect(new Set(s.icons.map((i) => i.bg)).size).toBe(4);
  expect(Math.abs(s.close.w - s.close.h)).toBeLessThan(1);
  expect(parseFloat(s.close.radius)).toBeGreaterThanOrEqual(s.close.w / 2 - 1);
  expect(s.close.top).toBeLessThan(40);
  const [cr = 0, cg = 0, cb = 0] = (s.claim.bg.match(/[\d.]+/g) ?? []).map(Number);
  expect(cg).toBeGreaterThan(150);
  expect(cg).toBeGreaterThan(cr);
  expect(cg).toBeGreaterThan(cb);
  expect(contrast(s.claim.fg, s.claim.bg)).toBeGreaterThanOrEqual(4.5);
  // a translucent tint on the dark frame: the colour seen over the frame (map behind: black)
  const [gr = 255, gg = 255, gb = 255] = (over(s.goTo.bg, over(s.listBg, over(s.frame, 'rgb(0, 0, 0)'))).match(/[\d.]+/g) ?? []).map(Number);
  expect((gr + gg + gb) / 3).toBeLessThan(110);
  // text on the frame over a black and over a white map
  for (const under of ['rgb(0, 0, 0)', 'rgb(255, 255, 255)']) {
    const bg = over(s.listBg, over(s.frame, under));
    for (const t of s.texts) expect(contrast(t.fg, bg), `${t.c} over ${under}`).toBeGreaterThanOrEqual(4.5);
  }
  await evidence(page, 'TC-112', 1);
});
