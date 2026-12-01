import { expect, test } from '@playwright/test';
import { HD, api, closeOpened, enterHall, evidence, newHv, offerBox, openOffering, openTemple, setBalance, sitOn, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-10.1] TC-065 two tabs: tab B still showing 100 xu offers 100 after tab A spent them → refused, balance shown 0', async ({ browser }) => {
  test.setTimeout(180_000);
  const hv = await newHv(browser, { viewport: HD });
  await setBalance(hv.page, 100);
  const a = hv.page;
  // S32 mở ở hai thẻ: A (quỳ, bảng "Cúng dường" mở) …
  await openTemple(a);
  await enterHall(a);
  await sitOn(a, 9);
  await openOffering(a);
  await expect(offerBox(a).getByText('Số dư: 100 xu', { exact: true })).toBeVisible();
  // … and B
  const b = await hv.ctx.newPage();
  await openTemple(b);
  await enterHall(b);
  await sitOn(b, 10);
  await expect(b.locator('.temple-panel__balance')).toHaveText('Số dư: 100 xu');
  // 1. Thẻ A cúng dường 100 xu
  await a.bringToFront();
  await offerBox(a).getByRole('button', { name: '100 xu', exact: true }).click();
  await offerBox(a).getByRole('button', { name: 'Cúng dường 100 xu' }).click();
  await a.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
  await expect(a.locator('.temple-panel__message')).toHaveText('Bạn đã cúng dường 100 xu. Cảm ơn tấm lòng của bạn.');
  await evidence(a, 'TC-065', 'A');
  expect((await api(a, 'GET', '/api/temple')).balance).toBe(0);
  // 2. Thẻ B (vẫn hiển thị 100) cúng dường 100 xu
  await b.bringToFront();
  await expect(b.locator('.temple-panel__balance')).toHaveText('Số dư: 100 xu');
  await openOffering(b);
  const box = offerBox(b);
  await expect(box.getByText('Số dư: 100 xu', { exact: true })).toBeVisible();
  await box.getByRole('button', { name: '100 xu', exact: true }).click();
  await box.getByRole('button', { name: 'Cúng dường 100 xu' }).click();
  await b.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
  await expect(box.getByText('Bạn không đủ xu để cúng dường 100 xu.', { exact: true })).toBeVisible();
  await expect(box.getByText('Số dư: 0 xu', { exact: true })).toBeVisible();
  await expect(b.locator('.temple-panel__balance')).toHaveText('Số dư: 0 xu');
  await expect(b.getByText('Bạn đã cúng dường 100 xu. Cảm ơn tấm lòng của bạn.')).toHaveCount(0);
  await evidence(b, 'TC-065', 'B');
  expect((await txs(b)).filter((x: any) => x.kind === 'offering')).toHaveLength(1);
  expect((await api(b, 'GET', '/api/temple')).balance).toBe(0);
});
