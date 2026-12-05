import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.9] TC-115 500 / 408 / 429 / 403 ở …/answers: giữ câu hỏi, "Thử lại"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
  const prompt = await page.locator('.simple-run__prompt').innerText();
  await page.waitForTimeout(1650);
  let first = true;
  for (const status of [500, 408, 429, 403]) {
    await page.route('**/api/game/runs/*/answers', (route) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ error: { code: 'X', message: 'x', requestId: 'r' } }) }),
    );
    if (first) await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').first().click();
    else await page.getByRole('button', { name: 'Thử lại' }).click();
    first = false;
    await expect(page.getByText('Chưa gửi được câu trả lời. Vui lòng thử lại.'), String(status)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
    expect(await page.locator('.simple-run__prompt').innerText()).toBe(prompt);
    await expect(page.locator('.simple-run__option--right, .simple-run__option--wrong')).toHaveCount(0);
    await expect(page).toHaveURL(/luot-choi/);
    await evidence(page, 'TC-115', status);
    await page.unroute('**/api/game/runs/*/answers');
  }
});
