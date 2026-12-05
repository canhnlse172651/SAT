import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-13.5] TC-068 2D: "Đi tới" of each row closes the panel and focuses the card "Khách sạn" / "Chùa" / "Chạy cùng chibi" in view, opens nothing', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  await preset(page, ['topic@khach-san', 'temple', 'run-1']);
  await openMap(page);
  for (const [id, item, name] of [
    ['topic@khach-san', 'conv2', 'Khách sạn'],
    ['temple', 'temple', 'Chùa'],
    ['run-1', 'runner', 'Chạy cùng chibi'],
  ] as const) {
    await openPanel(page);
    await row(page, id).getByRole('button', { name: 'Đi tới' }).click();
    await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
    const card = page.locator(`[data-item="${item}"]`).first();
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport();
    await expect(card).toContainText(name);
    await page.waitForTimeout(800);
    await expect(page).toHaveURL(/\/giai-tri$/);
    await evidence(page, 'TC-068', item);
  }
});
