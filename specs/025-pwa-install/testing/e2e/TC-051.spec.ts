import { expect, test } from '@playwright/test';
import { DESKTOP, S05, classWithSet, closeOpened, evidence, gvPage, hvPage } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-8.4] TC-051 installed app: S05 and S12 (own way back) get no second "Quay lại" in the header', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const { page } = await hvPage(browser, { installed: true }, data.students[0]);
  // 1. Mở S05 và S12
  for (const [id, path] of [
    ['S05', S05(data.cls, data.sets[0]!)],
    ['S12', `/hv/hoc-vien/${data.students[1]}`],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await page.waitForTimeout(800);
    await expect(page.locator('.pwa-back'), `${id}: no shell "Quay lại"`).toHaveCount(0);
    expect(await page.getByRole('banner').getByRole('button', { name: 'Quay lại' }).count(), id).toBeLessThanOrEqual(1);
    // the screen's own way back is there
    await expect(
      page.getByRole('link', { name: /Về trang bài|Quay lại|Về lớp/ }).or(page.getByRole('button', { name: /Quay lại|Về trang bài/ })).first(),
      id,
    ).toBeVisible();
    await evidence(page, 'TC-051', id);
  }
});
