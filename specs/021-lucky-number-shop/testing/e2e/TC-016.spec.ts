import { type Locator, expect, test } from '@playwright/test';
import { buyUi, cell, closeOpened, drawNow, evidence, openLucky, preset, seedHv, settleBoxes, waitLoaded, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

const nameOf = async (l: Locator) => (await l.evaluate((e) => (e as HTMLElement).innerText === undefined ? '' : e.textContent ?? '')).replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();

test('[021:AC-3.4] TC-016 readable name "Số 38, 三十八, sānshíbā" + state; "Số 38" not shown', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2);
  await wallet(page, 1000);
  await openLucky(page);
  const c = cell(page, 38);
  await expect(c).toHaveAccessibleName(/^Số 38, ?三十八 ?, ?sānshíbā$/);
  expect(await nameOf(c)).toBe('Số 38, 三十八, sānshíbā');
  await expect(c.locator('[lang="zh-Hans"]')).toHaveText('三十八');
  await expect(c.locator('[lang^="zh"][lang*="pinyin"], [lang^="zh-Latn"]')).toHaveText('sānshíbā');
  // "Số 38" is for screen readers only
  // what the eye sees: the cell without its visually hidden (.sr-only) parts, which only screen readers read
  const shown = await c.evaluate((e) => {
    const k = e.cloneNode(true) as HTMLElement;
    k.querySelectorAll('.sr-only').forEach((x) => x.remove());
    return k.textContent ?? '';
  });
  const srOnly = await c.locator('.sr-only').first().evaluate((e) => { const s = getComputedStyle(e); return s.position === 'absolute' && (s.clip.includes('rect(0') || s.clipPath.includes('inset') || e.getBoundingClientRect().width <= 1); });
  expect(srOnly).toBe(true);
  expect(shown).not.toContain('Số 38');
  expect(shown).not.toMatch(/\d/);
  // chosen
  await c.click();
  expect(await nameOf(c)).toBe('Số 38, 三十八, sānshíbā, Đã chọn');
  await c.click();
  // bought
  await buyUi(page, [37, 38]);
  expect(await nameOf(c)).toBe('Số 38, 三十八, sānshíbā, Đã mua');
  await evidence(page, 'TC-016', 'bought');
  // a result: Trúng
  await preset(page, winnersWith([38]));
  await drawNow(page);
  await page.reload();
  await waitLoaded(page);
  await settleBoxes(page);
  const chip = page.locator('.lucky-latest .lucky-list[aria-label="Số của bạn"] li').filter({ hasText: '三十八' });
  expect(await nameOf(chip)).toBe('Số 38, 三十八, sānshíbā, Trúng');
  const lost = page.locator('.lucky-latest .lucky-list[aria-label="Số của bạn"] li').filter({ hasText: '三十七' });
  expect(await nameOf(lost)).toBe('Số 37, 三十七, sānshíqī, Trượt');
  await evidence(page, 'TC-016', 'won');
});
