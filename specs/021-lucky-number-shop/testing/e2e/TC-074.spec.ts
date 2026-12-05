import { type Page, expect, test } from '@playwright/test';
import { buyButton, cell, closeOpened, confirmBox, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

/** Elements of the page with a running transition / animation longer than 10 ms. */
const moving = (page: Page) =>
  page.evaluate(() => {
    const secs = (v: string) => Math.max(...v.split(',').map((x) => (x.trim().endsWith('ms') ? parseFloat(x) / 1000 : parseFloat(x) || 0)));
    return [...document.querySelectorAll('body *')]
      .map((e) => { const s = getComputedStyle(e); return { cls: (e as HTMLElement).className?.toString().slice(0, 40), t: secs(s.transitionDuration), a: s.animationName !== 'none' ? secs(s.animationDuration) : 0 }; })
      .filter((x) => x.t > 0.01 || x.a > 0.01);
  });

test('[021:AC-16.4] TC-074 reduced motion: no transition or animation on S28, everything still works', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2, { reducedMotion: true });
  await openLucky(page);
  const found: unknown[] = [...(await moving(page))];
  await cell(page, 1).click();
  await expect(cell(page, 1)).toHaveAttribute('aria-selected', 'true');
  found.push(...(await moving(page)));
  await buyButton(page).click();
  await expect(confirmBox(page)).toBeVisible();
  found.push(...(await moving(page)));
  await confirmBox(page).getByRole('button', { name: 'Hủy' }).click();
  await page.getByRole('button', { name: 'Lịch sử quay số' }).click();
  await expect(page.getByRole('dialog', { name: 'Lịch sử quay số' })).toBeVisible();
  found.push(...(await moving(page)));
  await page.getByRole('dialog', { name: 'Lịch sử quay số' }).getByRole('button', { name: 'Đóng' }).click();
  console.log('moving', JSON.stringify(found).slice(0, 800));
  await evidence(page, 'TC-074');
  expect(found).toEqual([]);
});
