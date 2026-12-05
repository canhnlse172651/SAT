import { expect, test } from '@playwright/test';
import { axe, contrast, over } from './a11y';
import { DESKTOP, closeOpened, evidence, newHv, notice, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:NFR-7] TC-086 axe-core (WCAG A / AA) on the panel, the box and the notice: 0 violations; text ≥ 4,5:1 over a white and a black map, button / badge ≥ 3:1', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, bypassCSP: true, noWebGL: true });
  await preset(page, ['bridge', 'temple', 'run-1'], [0, 0, 1], false);
  // the box
  await openMap(page, { keepBox: true });
  await expect(page.locator('.missions-box')).toBeVisible({ timeout: 10_000 });
  const vBox = await axe(page, '.missions-box');
  await evidence(page, 'TC-086', 'box');
  await page.getByRole('button', { name: 'Để sau' }).click();
  // the panel
  await openPanel(page);
  const vPanel = await axe(page, '.missions-panel');
  const vButton = await axe(page, '.missions-button');
  await evidence(page, 'TC-086', 'panel');
  // the notice (2D "Đi tới" of the bridge with the panel closed)
  await row(page, 'bridge').getByRole('button', { name: 'Đi tới' }).click();
  await expect(notice(page)).toBeVisible({ timeout: 5000 });
  const vNotice = await axe(page, '.mission-notice-slot');
  await evidence(page, 'TC-086', 'notice');
  console.log('box', vBox, 'panel', vPanel, 'button', vButton, 'notice', vNotice);
  expect([...vBox, ...vPanel, ...vButton, ...vNotice]).toEqual([]);
  // contrast over a white / black map, 3D frame colours
  const d3 = await newHv(browser, { viewport: DESKTOP });
  await preset(d3.page, ['topic@nha-hang', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(d3.page);
  const panel = await openPanel(d3.page);
  const s = await panel.evaluate((e) => {
    const cs = (x: Element) => getComputedStyle(x);
    const list = e.querySelector('.missions-list')!;
    const texts = Array.from(e.querySelectorAll<HTMLElement>('.mission-row__name, .mission-row__desc, .mission-row__tier, .mission-row__count, .mission-row__state, .mission-row__xu, .missions-panel__refresh, .missions-panel__note, .missions-panel__title, .missions-panel__date')).map((x) => ({ c: x.className.split(' ')[0], fg: cs(x).color, bg: cs(x).backgroundColor }));
    const b = document.querySelector('.missions-button')!;
    const badge = document.querySelector('.missions-button__badge');
    const ring = badge ? cs(badge).borderTopColor : null;
    return { frame: cs(e).backgroundColor, list: cs(list).backgroundColor, texts, button: { bg: cs(b).backgroundColor, fg: cs(b).color, border: cs(b).borderColor }, badge: badge ? cs(badge).backgroundColor : null, ring };
  });
  console.log(JSON.stringify(s));
  const bad: string[] = [];
  for (const under of ['rgb(0, 0, 0)', 'rgb(255, 255, 255)']) {
    const base = over(s.list, over(s.frame, under));
    for (const t of s.texts) {
      const bg = t.bg && !/rgba\(0, 0, 0, 0\)/.test(t.bg) ? over(t.bg, base) : base;
      const c = contrast(t.fg, bg);
      if (c < 4.5) bad.push(`${t.c} ${c.toFixed(2)} over ${under}`);
    }
    const btnBg = over(s.button.bg, under);
    const icon = contrast(s.button.fg, btnBg);
    if (icon < 3) bad.push(`button icon ${icon.toFixed(2)} over ${under}`);
    if (s.badge) {
      // the badge is set off by its own ring (WCAG 1.4.11: against the adjacent colour)
      const bc = contrast(s.badge, s.ring ?? btnBg);
      if (bc < 3) bad.push(`badge ${bc.toFixed(2)} over ${under}`);
    }
  }
  console.log('contrast problems', bad);
  expect(bad).toEqual([]);
});
