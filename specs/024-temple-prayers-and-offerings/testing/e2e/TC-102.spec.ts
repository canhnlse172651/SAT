import { expect, test } from '@playwright/test';
import { closeOpened, evidence, kneelingHv, offerBox, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

const focusName = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    if (!e) return '';
    return `${e.tagName.toLowerCase()}:${(e.getAttribute('aria-label') ?? e.innerText ?? '').trim().slice(0, 60)}`;
  });
const inside = (page: import('@playwright/test').Page, sel: string) => page.evaluate((s) => !!document.activeElement?.closest(s), sel);

test('[024:AC-15.3] [024:NFR-8] TC-102 the boxes: focus on the field / title, Tab stays inside, Esc = "Hủy" / "Tiếp tục viết" / "Đóng", focus back on the opening button', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await kneelingHv(browser, { balance: 500 });
  const log: Record<string, unknown> = {};
  // 1. "Cầu nguyện" (Tab trong hộp, Esc)
  const prayBtn = page.getByRole('button', { name: 'Cầu nguyện', exact: true });
  await prayBtn.focus();
  await page.keyboard.press('Enter');
  await expect(prayerBox(page)).toBeVisible();
  await expect(prayerField(page)).toBeFocused();
  const tabs: boolean[] = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    tabs.push(await inside(page, '[role="dialog"]'));
  }
  log.prayTabsInside = tabs;
  await page.keyboard.press('Escape');
  await expect(prayerBox(page)).toHaveCount(0);
  await expect(prayBtn).toBeFocused();
  // with text: Esc → "Bỏ lời cầu nguyện đang viết?" (focus on its title), Esc = "Tiếp tục viết"
  await page.keyboard.press('Enter');
  await expect(prayerField(page)).toBeFocused();
  await page.keyboard.type('Con cầu');
  await page.keyboard.press('Escape');
  const discard = page.getByRole('alertdialog', { name: 'Bỏ lời cầu nguyện đang viết?' }).or(page.getByRole('dialog', { name: 'Bỏ lời cầu nguyện đang viết?' }));
  await expect(discard).toBeVisible();
  await page.waitForTimeout(400);
  log.discardFocus = await focusName(page);
  const discardTabs: boolean[] = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    discardTabs.push(await page.evaluate(() => !!document.activeElement?.closest('[role="alertdialog"], [role="dialog"]')));
  }
  log.discardTabsInside = discardTabs;
  await page.keyboard.press('Escape');
  await expect(discard).toHaveCount(0);
  await expect(prayerBox(page)).toBeVisible();
  await expect(prayerField(page)).toHaveValue('Con cầu');
  log.afterKeepWriting = await focusName(page);
  // close it for good: Esc → discard box → "Bỏ"
  await page.keyboard.press('Escape');
  await discard.getByRole('button', { name: /^Bỏ/ }).click();
  await expect(prayerBox(page)).toHaveCount(0);
  await expect(prayBtn).toBeFocused();
  // 2. "Cúng dường" → chọn → xác nhận → Esc
  const offerBtn = page.locator('.temple-panel__buttons').getByRole('button', { name: 'Cúng dường', exact: true });
  await offerBtn.focus();
  await page.keyboard.press('Enter');
  await expect(offerBox(page)).toBeVisible();
  await page.waitForTimeout(400);
  log.offerFocus = await focusName(page);
  const offerTabs: boolean[] = [];
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    offerTabs.push(await inside(page, '[role="dialog"]'));
  }
  log.offerTabsInside = offerTabs;
  await offerBox(page).getByRole('button', { name: '10 xu', exact: true }).click();
  await offerBox(page).getByRole('button', { name: 'Cúng dường 10 xu' }).focus();
  await page.keyboard.press('Enter');
  const confirm = page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' });
  await expect(confirm).toBeVisible();
  await page.waitForTimeout(400);
  log.confirmFocus = await focusName(page);
  const confirmTabs: boolean[] = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    confirmTabs.push(await inside(page, '[role="alertdialog"]'));
  }
  log.confirmTabsInside = confirmTabs;
  await page.keyboard.press('Escape');
  await expect(confirm).toHaveCount(0);
  await page.waitForTimeout(400);
  log.afterConfirmEsc = { offerOpen: await offerBox(page).isVisible(), focus: await focusName(page) };
  await evidence(page, 'TC-102', 'after-confirm-esc');
  await page.keyboard.press('Escape');
  await expect(offerBox(page)).toHaveCount(0);
  await expect(offerBtn).toBeFocused();
  expect((await page.locator('.temple-panel__balance').innerText()).trim()).toBe('Số dư: 500 xu');
  // 3. "Lời cầu nguyện của tôi" → Esc
  const mineBtn = page.getByRole('button', { name: 'Lời cầu nguyện của tôi' });
  await mineBtn.focus();
  await page.keyboard.press('Enter');
  const mine = page.getByRole('dialog', { name: 'Lời cầu nguyện của tôi' });
  await expect(mine).toBeVisible();
  await evidence(page, 'TC-102', 'mine');
  await page.waitForTimeout(400);
  log.mineFocus = await focusName(page);
  const mineTabs: boolean[] = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    mineTabs.push(await inside(page, '[role="dialog"]'));
  }
  log.mineTabsInside = mineTabs;
  await page.keyboard.press('Escape');
  await expect(mine).toHaveCount(0);
  await expect(mineBtn).toBeFocused();
  console.log(JSON.stringify(log));
  for (const k of ['prayTabsInside', 'discardTabsInside', 'offerTabsInside', 'confirmTabsInside', 'mineTabsInside'])
    expect((log[k] as boolean[]).every(Boolean), `${k}: Tab stays in the box`).toBe(true);
  expect(log.discardFocus, 'focus on the discard box title').toMatch(/^h\d:Bỏ lời cầu nguyện đang viết\?/);
  expect(log.offerFocus, 'focus on the "Cúng dường" title').toMatch(/^h\d:Cúng dường/);
  expect(log.confirmFocus, 'focus on the confirm title').toMatch(/^h\d:Xác nhận cúng dường/);
  expect(log.mineFocus, 'focus on the "Lời cầu nguyện của tôi" title').toMatch(/^h\d:Lời cầu nguyện của tôi/);
  expect((log.afterConfirmEsc as { offerOpen: boolean }).offerOpen, 'Esc on the confirm box = "Hủy" (back to the panel)').toBe(true);
  expect((log.afterConfirmEsc as { focus: string }).focus, 'focus back on the button that opened the confirm box').toBe('button:Cúng dường 10 xu');
});
