import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-4.5] TC-017 hover / keyboard focus highlights a building', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  await page.getByRole('heading', { level: 1, name: 'Giải trí' }).hover();
  await page.waitForTimeout(300);
  expect((await village(page)).highlight).toBeNull();
  const sb = (await label(page, 'store').boundingBox())!;
  await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2);
  await expect.poll(async () => (await village(page)).highlight).toBe('store');
  await evidence(page, 'TC-017', 1);
  await page.getByRole('heading', { level: 1, name: 'Giải trí' }).hover();
  // 2. Tab to "AI là triệu phú"
  await label(page, 'runner').focus();
  await page.keyboard.press('ArrowRight');
  await expect(label(page, 'quiz')).toBeFocused();
  await expect.poll(async () => (await village(page)).highlight).toBe('quiz');
  await evidence(page, 'TC-017', 2);
});
