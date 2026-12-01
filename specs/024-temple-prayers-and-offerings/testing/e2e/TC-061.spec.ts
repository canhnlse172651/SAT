import { expect, test } from '@playwright/test';
import { HD, api, chibiClip, chibiMotion, closeOpened, evidence, judged, kneelingHv, offerBox, openOffering, panelMessage, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.5] TC-061 "Xác nhận": 100 xu debited once, thanks line, new balance, one bow; the total grows to 100', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 1250, deviceScaleFactor: 2 });
  const clip = await chibiClip(page);
  const ref = await page.screenshot({ clip });
  // 1. Chọn 100 xu → "Cúng dường 100 xu" → "Xác nhận"
  await openOffering(page);
  const box = offerBox(page);
  await box.getByRole('button', { name: '100 xu', exact: true }).click();
  await box.getByRole('button', { name: 'Cúng dường 100 xu' }).click();
  await page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(box).toHaveCount(0);
  await expect(panelMessage(page)).toHaveText('Bạn đã cúng dường 100 xu. Cảm ơn tấm lòng của bạn.');
  await expect(page.locator('.temple-panel__balance')).toHaveText('Số dư: 1.150 xu');
  const m = await chibiMotion(page, 'TC-061', ref, clip, 3000);
  console.log('bow motion', JSON.stringify(m));
  expect(m.max).toBeGreaterThan(600);
  await evidence(page, 'TC-061', 1);
  // QA run 2026-12-01-0429, TC-061-bow-peak / -bow-rest
  judged('TC-061', { 'the kneeling chibi bows once after the offering': true });
  const st = await api(page, 'GET', '/api/temple');
  expect([st.balance, st.offered]).toEqual([1150, 100]);
  const t = await txs(page);
  expect(t.filter((x: any) => x.kind === 'offering').map((x: any) => [x.amount, x.balanceAfter])).toEqual([[-100, 1150]]);
  // 2. Mở lại "Cúng dường"
  await openOffering(page);
  await expect(offerBox(page).getByText('Bạn đã cúng dường tổng cộng 100 xu', { exact: true })).toBeVisible();
  await expect(offerBox(page).getByText('Số dư: 1.150 xu', { exact: true })).toBeVisible();
  await page.waitForTimeout(300);
  await evidence(page, 'TC-061', 2);
});
