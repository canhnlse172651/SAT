/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, MAIN_ROWS, TALK_ROWS, closeExtra, closeOpened, evidence, guideButton, newHv, openMap, quizRound, setBalance, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.2] TC-080 the menu: 8 rows, names and 3D icons only, groups with a chevron', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await voc30(page);
  await setBalance(page, 100);
  await quizRound(page);
  await openMap(page);
  await guideButton(page).click();
  const menu = page.locator('#village-guide-menu');
  await expect(menu).toBeVisible();
  const rows = page.locator('#village-guide-menu > li > [role=menuitem]');
  expect(await rows.allInnerTexts()).toEqual(MAIN_ROWS);
  const kinds = await rows.evaluateAll((els) => els.map((e) => [...e.children].map((c) => c.className.split(' ')[0] + (c.tagName === 'IMG' ? ':img' : ''))));
  console.log('[TC-080] row children', JSON.stringify(kinds));
  kinds.forEach((k, i) => {
    const group = MAIN_ROWS[i] === 'Công viên' || MAIN_ROWS[i] === 'Giao tiếp';
    if (group) expect(k.map((c) => c.replace(':img', '')), MAIN_ROWS[i]).toEqual(['village-guide__icon', 'village-guide__name', 'village-guide__chevron']);
    else expect(k.map((c) => c.replace(':img', '')), MAIN_ROWS[i]).toEqual(['village-guide__name', 'village-guide__icon']);
  });
  const panel = page.locator('.village-guide').first();
  await expect(panel.getByRole('heading')).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Đóng' })).toHaveCount(0);
  await expect(panel.getByText(/Đang chơi dở|Sắp ra mắt|Hôm nay/)).toHaveCount(0);
  await expect(panel.locator('svg[class*=lock], .village-guide__chip')).toHaveCount(0);
  await evidence(page, 'TC-080', 1);
  await page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }).click();
  const sub = page.locator('#village-guide-submenu [role=menuitem]');
  expect(await sub.allInnerTexts()).toEqual(TALK_ROWS);
  const subKinds = await sub.evaluateAll((els) => els.map((e) => [...e.children].map((c) => c.className.split(' ')[0])));
  for (const k of subKinds) expect(k).toEqual(['village-guide__name', 'village-guide__icon']);
  await expect(page.locator('.village-guide--sub').getByText(/Hôm nay|Đang chơi dở/)).toHaveCount(0);
  await evidence(page, 'TC-080', 2);
});
