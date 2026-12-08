// V26-96: no 2D version; V26-99: no blur.
import { expect, test } from '@playwright/test';
import { over } from './a11y';
import { DESKTOP, PHONE, type HvOptions, alphaOf, closeOpened, evidence, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

const runs: { name: string; o: HvOptions; opaque: boolean }[] = [
  { name: '3d-1280', o: { viewport: DESKTOP }, opaque: false },
  { name: '3d-390', o: { viewport: PHONE }, opaque: false },
  { name: 'rt-1280', o: { viewport: DESKTOP, media: { reducedTransparency: true } }, opaque: true },
  { name: 'rt-390', o: { viewport: PHONE, media: { reducedTransparency: true } }, opaque: true },
];

for (const r of runs) {
  test(`[023:AC-5.7] TC-111 the daily box: pre-tinted dark frame without blur (≥ 0,95 under reduced transparency), rows in one rounded block with 44 px icon tiles per slot and thin separators, green "Xem nhiệm vụ", dark "Để sau" (${r.name})`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, r.o);
    await preset(page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
    await openMap(page, { keepBox: true });
    const box = page.locator('.missions-box');
    await expect(box).toBeVisible({ timeout: 10_000 });
    const s = await box.evaluate((e) => {
      const c = getComputedStyle(e);
      const list = e.querySelector('.missions-list') as HTMLElement;
      const lc = getComputedStyle(list);
      const rows = Array.from(e.querySelectorAll('.mission-row')).map((x) => getComputedStyle(x));
      const icons = Array.from(e.querySelectorAll<HTMLElement>('.mission-row__icon')).map((i) => ({ w: i.getBoundingClientRect().width, h: i.getBoundingClientRect().height, bg: getComputedStyle(i).backgroundColor }));
      const btn = (t: string) => {
        const b = Array.from(e.querySelectorAll('button')).find((x) => (x as HTMLElement).innerText.trim() === t)!;
        const bc = getComputedStyle(b);
        return { bg: bc.backgroundColor, fg: bc.color };
      };
      return {
        bg: c.backgroundColor, blur: c.backdropFilter, listRadius: parseFloat(lc.borderRadius), listBg: lc.backgroundColor,
        seps: Array.from(e.querySelectorAll(".missions-list > li + li")).map((x) => `${getComputedStyle(x).backgroundImage} | ${getComputedStyle(x).backgroundSize}`),
        icons, view: btn('Xem nhiệm vụ'), later: btn('Để sau'),
      };
    });
    console.log(r.name, JSON.stringify(s));
    const a = alphaOf(s.bg);
    // V26-99: no backdrop blur over the live canvas
    expect(s.blur).toBe('none');
    if (r.opaque) expect(a).toBeGreaterThanOrEqual(0.95);
    else {
      expect(a).toBeGreaterThanOrEqual(0.65);
      expect(a).toBeLessThanOrEqual(0.75);
    }
    expect(s.listRadius).toBeGreaterThan(0);
    expect(s.icons).toHaveLength(3);
    for (const i of s.icons) {
      expect(Math.round(i.w)).toBe(44);
      expect(Math.round(i.h)).toBe(44);
    }
    expect(new Set(s.icons.map((i) => i.bg)).size).toBe(3);
    for (const sep of s.seps) expect(sep, 'thin separator: a 1 px line').toMatch(/linear-gradient.* [|] .* 1px$/);
    // "Xem nhiệm vụ": bright green; "Để sau": dark
    const [vr = 0, vg = 0, vb = 0] = (s.view.bg.match(/[\d.]+/g) ?? []).map(Number);
    expect(vg).toBeGreaterThan(150);
    expect(vg).toBeGreaterThan(vr);
    expect(vg).toBeGreaterThan(vb);
    // a translucent tint on the dark frame: the colour seen over the frame (map behind: black)
    const [lr = 255, lg = 255, lb = 255] = (over(s.later.bg, over(s.bg, 'rgb(0, 0, 0)')).match(/[\d.]+/g) ?? []).map(Number);
    expect((lr + lg + lb) / 3).toBeLessThan(110);
    await evidence(page, 'TC-111', r.name);
  });
}
