import { expect, test } from '@playwright/test';
import { T04, api, classWithSet, closeOpened, evidence, gvPage, installButton, offerInstall, promptCalls, toastRegion } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.6] TC-015 GV on T04 with unsaved typing, "Cài ứng dụng" then cancel (dismissed): same screen, scroll and typed text', async ({ browser }) => {
  test.setTimeout(90_000);
  // a short window so T04 scrolls
  const { page } = await gvPage(browser, { viewport: { width: 1280, height: 360 } });
  const data = await classWithSet(page);
  // 1. Mở T04 của một lớp, cuộn xuống, gõ dở vào một ô nhập (chưa lưu)
  await page.goto(`${T04(data.cls)}?tab=hoc-vien`);
  const search = page.getByRole('searchbox', { name: 'Tìm học viên trong lớp' });
  await expect(search).toBeVisible();
  await expect(page.getByRole('tabpanel', { name: /Học viên/ })).toBeVisible();
  await page.waitForTimeout(500);
  // typing a part of a student's name keeps the list (and the page) long enough to scroll
  const typed = (await api<{ items: { displayName: string }[] }>(page, 'GET', '/api/students')).items[0]!.displayName.slice(0, 4);
  await search.fill(typed);
  const main = page.locator('main.gv-content');
  await main.hover();
  await page.mouse.wheel(0, 400);
  await expect.poll(() => main.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  // the screen's scroll position (T04 scrolls inside the shell's main area)
  const scrollOf = () =>
    page.evaluate(() => ({ win: window.scrollY, main: document.querySelector<HTMLElement>('main.gv-content')!.scrollTop }));
  const before = await scrollOf();
  expect(before.main, 'the page scrolled').toBeGreaterThan(0);
  const url = page.url();
  // 2. Chọn "Cài ứng dụng", hủy
  await offerInstall(page, 'dismissed');
  await installButton(page).click();
  await expect.poll(async () => (await promptCalls(page)).length).toBe(1);
  await page.waitForTimeout(1000);
  expect(page.url()).toBe(url);
  expect(await scrollOf()).toEqual(before);
  await expect(search).toHaveValue(typed);
  await expect(toastRegion(page).getByRole('status')).toHaveCount(0);
  await evidence(page, 'TC-015', 1);
});
