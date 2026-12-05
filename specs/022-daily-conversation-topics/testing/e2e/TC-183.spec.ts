import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-26.4] TC-183 the old S30 link of 3.3 opens S31 Siêu thị & chợ at the story (not situation 3); no way to choose a situation', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/giao-tiep/sieu-thi-cho/3');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('sieu-thi-cho')}$`));
  await waitPhase(page, ['await']);
  expect((await story(page)).stage).toBe(1);
  await expect(page.getByText(/^Chặng 1\/3/).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^(Bắt đầu|Học lại)$/ })).toHaveCount(0);
  await expect(page.getByText(/Các tình huống|Vai của bạn|Hôm nay: (Chưa học|Đã hoàn thành)/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  const menu = (await page.locator('.story-menu__box').innerText()).replace(/\s+/g, ' ');
  console.log('[TC-183] menu', menu);
  expect(menu).not.toMatch(/tình huống/i);
  await page.keyboard.press('Escape');
  await evidence(page, 'TC-183', 1);
});
