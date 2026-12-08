import { type Locator, expect, test } from '@playwright/test';
import { axe, contrast, over } from './a11y';
import { DESKTOP, closeOpened, evidence, guide, newHv, notice, openMap, openPanel, preset } from './helpers';

test.afterEach(closeOpened);

/** Text colours inside a dark frame (panel or box) and the frame's own colours. */
const measure = (frame: Locator) =>
  frame.evaluate((e) => {
    const cs = (x: Element) => getComputedStyle(x);
    const list = e.querySelector('.missions-list');
    const texts = Array.from(
      e.querySelectorAll<HTMLElement>(
        '.mission-row__name, .mission-row__desc, .mission-row__tier, .mission-row__count, .mission-row__state, .mission-row__xu, .missions-panel__refresh, .missions-panel__note, .missions-panel__title, .missions-panel__date, .missions-box__title, .missions-box__date, .missions-box__line, .missions-box__bonus',
      ),
    ).map((x) => ({ c: `${x.className.split(' ').join('.')} "${x.innerText.trim().slice(0, 24)}"`, fg: cs(x).color, bg: cs(x).backgroundColor, inList: !!x.closest('.missions-list') }));
    return { frame: cs(e).backgroundColor, list: list ? cs(list).backgroundColor : 'rgba(0, 0, 0, 0)', texts };
  });

// V26-96: the 3D map only (the notice comes from walking to the bridge); V26-99: the frames have no blur.
test('[023:NFR-7] TC-086 axe-core (WCAG A / AA) on the box, the panel, the button and the notice: 0 violations; text ≥ 4,5:1 over a white and a black map, button / badge ≥ 3:1', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, bypassCSP: true });
  await preset(page, ['bridge', 'temple', 'run-1'], [0, 0, 1], false);
  // 1. the daily box
  await openMap(page, { keepBox: true });
  const boxEl = page.locator('.missions-box');
  await expect(boxEl).toBeVisible({ timeout: 10_000 });
  const vBox = await axe(page, '.missions-box');
  const box = await measure(boxEl);
  await evidence(page, 'TC-086', 'box');
  await page.getByRole('button', { name: 'Để sau' }).click();
  // 2. the panel and the button
  const panelEl = await openPanel(page);
  const vPanel = await axe(page, '.missions-panel');
  const vButton = await axe(page, '.missions-button');
  const panel = await measure(panelEl);
  const btn = await page.locator('.missions-button').evaluate((b) => {
    const cs = (x: Element) => getComputedStyle(x);
    const badge = document.querySelector('.missions-button__badge');
    return { bg: cs(b).backgroundColor, fg: cs(b).color, badge: badge ? cs(badge).backgroundColor : null, ring: badge ? cs(badge).borderTopColor : null };
  });
  await evidence(page, 'TC-086', 'panel');
  // 3. close the panel, walk to the bridge ("Chỉ đường" → "Công viên" → "Hồ và cầu gỗ"), the completion notice
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  await guide(page, 'Công viên', 'Hồ và cầu gỗ');
  await expect(notice(page)).toBeVisible({ timeout: 90_000 });
  const vNotice = await axe(page, '.mission-notice-slot');
  await evidence(page, 'TC-086', 'notice');
  console.log('axe box', vBox, 'panel', vPanel, 'button', vButton, 'notice', vNotice);
  expect([...vBox, ...vPanel, ...vButton, ...vNotice]).toEqual([]);
  // 4. contrast on the dark translucent frames over a white and a black map
  const bad: string[] = [];
  const low: string[] = [];
  for (const under of ['rgb(0, 0, 0)', 'rgb(255, 255, 255)']) {
    for (const [name, f] of [['box', box], ['panel', panel]] as const) {
      const frameBg = over(f.frame, under);
      for (const t of f.texts) {
        const base = t.inList ? over(f.list, frameBg) : frameBg;
        const bg = t.bg && !/rgba\(0, 0, 0, 0\)/.test(t.bg) ? over(t.bg, base) : base;
        const c = contrast(t.fg, bg);
        if (c < 4.5) bad.push(`${name} ${t.c} ${c.toFixed(2)} over ${under}`);
        if (/Hoàn thành/.test(t.c)) low.push(`${name} ${t.c} ${c.toFixed(2)} over ${under}`);
      }
    }
    const btnBg = over(btn.bg, under);
    const icon = contrast(btn.fg, btnBg);
    if (icon < 3) bad.push(`button icon ${icon.toFixed(2)} over ${under}`);
    if (btn.badge) {
      // the badge is set off by its own ring (WCAG 1.4.11: against the adjacent colour)
      const bc = contrast(btn.badge, btn.ring ?? btnBg);
      if (bc < 3) bad.push(`badge ${bc.toFixed(2)} over ${under}`);
    }
  }
  console.log('"Hoàn thành"', low);
  expect(low.length, '"Hoàn thành" measured').toBeGreaterThan(0);
  console.log('contrast problems', bad);
  expect(bad).toEqual([]);
});
