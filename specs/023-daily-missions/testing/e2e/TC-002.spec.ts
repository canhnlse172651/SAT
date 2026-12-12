import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, missionsButton, openMap, openPanel, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-1.2] TC-002 no new tab / screen for missions; S26 has the "Nhiệm vụ" button and the panel keeps the /giai-tri path', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 1, { viewport: PHONE });
  for (const path of ['/hv', '/tu-hoc']) {
    await page.goto(path);
    const nav = page.getByRole('navigation').last();
    await expect(nav).toBeVisible({ timeout: 15_000 });
    const names = await nav.locator('a, button').allInnerTexts();
    console.log(path, names.map((n) => n.replace(/\s+/g, ' ').trim()).join(' | '));
    expect(names.some((n) => /Nhiệm vụ/.test(n))).toBe(false);
    await expect(page.getByRole('link', { name: /Nhiệm vụ/ })).toHaveCount(0);
  }
  await openMap(page);
  await expect(missionsButton(page)).toBeVisible();
  await openPanel(page);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-002', 1);
});
