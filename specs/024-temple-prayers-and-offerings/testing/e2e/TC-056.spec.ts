import { expect, test } from '@playwright/test';
import { HD, api, closeOpened, enterHall, evidence, newHv, offerApi, offerBox, openOffering, openTemple, setBalance, sitOn } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.1] TC-056 the "Cúng dường" panel: balance with a thousands dot, own total, quick amounts, field, no-refund line, button off', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  // số dư 1.250 xu, đã cúng dường tổng 300 xu (1.550 − 300)
  await setBalance(page, 1550);
  expect((await offerApi(page, 300)).status).toBe(201);
  const st = await api(page, 'GET', '/api/temple');
  expect([st.balance, st.offered]).toEqual([1250, 300]);
  await openTemple(page);
  await enterHall(page);
  await sitOn(page, 9);
  // 1. Đang quỳ, "Cúng dường"
  await openOffering(page);
  const box = offerBox(page);
  await expect(box.getByText('Số dư: 1.250 xu', { exact: true })).toBeVisible();
  await expect(box.getByText('Bạn đã cúng dường tổng cộng 300 xu', { exact: true })).toBeVisible();
  for (const q of ['10 xu', '50 xu', '100 xu', '500 xu']) await expect(box.getByRole('button', { name: q, exact: true })).toBeEnabled();
  await expect(box.getByRole('textbox', { name: 'Số xu khác' })).toBeVisible();
  await expect(box.getByText('Xu cúng dường được trừ khỏi ví và không được hoàn lại.', { exact: true })).toBeVisible();
  await expect(box.getByRole('button', { name: 'Đóng', exact: true }).last()).toBeVisible();
  const offer = box.getByRole('button', { name: /^Cúng dường/ });
  await expect(offer).toHaveCount(1);
  await expect(offer).toBeDisabled();
  console.log('offer button text', await offer.innerText());
  await page.waitForTimeout(300);
  await evidence(page, 'TC-056', 1);
});
