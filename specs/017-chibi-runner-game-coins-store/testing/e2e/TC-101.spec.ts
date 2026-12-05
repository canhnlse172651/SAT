import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, openMap, S24, wallet } from './helpers';

test.afterAll(closeOpened);

const BAD = /hoàn tiền|hoàn xu|bán lại|^bán|tặng|đổi xu|^đổi$|đổi trang bị|chuyển xu|chuyển cho/i;
async function names(page: Page): Promise<string[]> {
  return page.getByRole('button').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim()));
}

test('[017:AC-11.3] TC-101 không có nút hoàn tiền, bán lại, tặng, đổi hay chuyển', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250, owned: ['shoes:leather'] });
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Chung' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Giày da,/ }).click();
  await expect(page.getByRole('heading', { name: 'Giày da' })).toBeVisible();
  const all: string[] = [];
  all.push(...(await names(page)));
  await evidence(page, 'TC-101', 1);
  await openLobby(page);
  all.push(...(await names(page)));
  await openMap(page);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
  all.push(...(await names(page)));
  await evidence(page, 'TC-101', 2);
  console.log(JSON.stringify([...new Set(all)]));
  expect(all.filter((n) => BAD.test(n))).toEqual([]);
});
