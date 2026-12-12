import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-8.5] TC-054 installed app 390 × 844: the tab bar pads with env(safe-area-inset-bottom); every tab bar and header item inside the viewport', async ({ browser }) => {
  const { page } = await hvPage(browser, { installed: true });
  // 1. Mở S01, đọc padding dưới của thanh tab
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  const tabbar = page.getByRole('navigation', { name: 'Thanh tab' });
  await expect(tabbar).toBeVisible();
  const usesInset = await tabbar.evaluate((nav) => {
    const rules: string[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      let list: CSSRuleList;
      try {
        list = sheet.cssRules;
      } catch {
        continue;
      }
      const walk = (rs: CSSRuleList) => {
        for (const r of Array.from(rs)) {
          if (r instanceof CSSStyleRule && nav.matches(r.selectorText) && /safe-area-inset-bottom/.test(r.cssText)) rules.push(r.cssText);
          if ('cssRules' in r && (r as CSSGroupingRule).cssRules) walk((r as CSSGroupingRule).cssRules);
        }
      };
      walk(list);
    }
    return rules;
  });
  console.log('TC-054 tab bar rules with the inset:', usesInset);
  expect(usesInset.length).toBeGreaterThan(0);
  expect(usesInset.join(' ')).toMatch(/padding[^;]*env\(safe-area-inset-bottom/);
  const vp = page.viewportSize()!;
  const items = [
    ...(await tabbar.getByRole('link').all()),
    ...(await page.getByRole('banner').getByRole('link').all()),
    ...(await page.getByRole('banner').getByRole('button').all()),
  ];
  expect(items.length).toBeGreaterThan(6);
  for (const it of items) {
    const b = (await it.boundingBox())!;
    const name = (await it.getAttribute('aria-label')) ?? (await it.innerText());
    expect(b.x, name).toBeGreaterThanOrEqual(0);
    expect(b.y, name).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width, name).toBeLessThanOrEqual(vp.width + 0.5);
    expect(b.y + b.height, name).toBeLessThanOrEqual(vp.height + 0.5);
  }
  await evidence(page, 'TC-054', 1);
});
