import { expect, test } from '@playwright/test';
import { closeOpened, evidence, LOBBY, newHv, openLobby } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.4] TC-012 "Cách chơi" chỉ mở khi chọn, nói đủ luật', async ({ browser }) => {
  const { page } = await newHv(browser);
  await openLobby(page);
  await page.waitForTimeout(1500);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Cách chơi' }).click();
  const d = page.getByRole('dialog', { name: 'Cách chơi' });
  await expect(d).toBeVisible();
  const t = await d.innerText();
  expect(t).toMatch(/vuốt/);
  expect(t).toMatch(/phím/);
  expect(t).toMatch(/3 mạng/);
  expect(t).toMatch(/đáp án đúng/);
  expect(t).toMatch(/đồng xu/);
  expect(t).toMatch(/300 xu/);
  await evidence(page, 'TC-012');
  await d.getByRole('button', { name: 'Đã hiểu' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(LOBBY + '$'));
});
