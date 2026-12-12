import { expect, test } from '@playwright/test';
import { HD, MAP, closeOpened, dismissMapBoxes, evidence, kneelingHv, offerBox, openOffering, panelMessage, txs } from './helpers';

test.afterEach(closeOpened);

const vnStamp = (iso: string) => {
  const d = new Date(Date.parse(iso) + 7 * 3600_000).toISOString();
  return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)} ${d.slice(11, 16)}`;
};

test('[024:AC-10.4] TC-068 "Lịch sử xu" on S26: "Cúng dường ở chùa" "−100 xu", time, "Số dư 1.150 xu"; S26 balance 1.150 xu', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 1250 });
  // vừa cúng dường 100 xu (số dư 1.150)
  await openOffering(page);
  await offerBox(page).getByRole('button', { name: '100 xu', exact: true }).click();
  await offerBox(page).getByRole('button', { name: 'Cúng dường 100 xu' }).click();
  await page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
  await expect(panelMessage(page)).toHaveText('Bạn đã cúng dường 100 xu. Cảm ơn tấm lòng của bạn.');
  const tx = (await txs(page)).find((x: any) => x.kind === 'offering');
  // 1. "Quay lại" → S26 → "Lịch sử xu"
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await dismissMapBoxes(page);
  await expect(page.locator('.village-bar__balance')).toHaveText('1.150 xu');
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(sheet).toBeVisible();
  const row = sheet.locator('.coin-history__row').first();
  await expect(row.locator('.coin-history__label')).toHaveText('Cúng dường ở chùa');
  await expect(row.locator('.coin-history__amount')).toHaveText('−100 xu');
  await expect(row.locator('.coin-history__when')).toHaveText(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
  await expect(row.locator('.coin-history__when')).toHaveText(vnStamp(tx.at));
  await expect(row.locator('.coin-history__balance')).toHaveText('Số dư 1.150 xu');
  await page.waitForTimeout(400);
  await evidence(page, 'TC-068', 1);
});
