import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, openCity, state, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.7] TC-007 a second tab takes the city over: the first shows the line + "Dùng ở đây", B sees one A, "Dùng ở đây" swaps back', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  const line = 'Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác.';
  // 1. A opens S26 in tab 2
  const tab2 = await a!.ctx.newPage();
  await openCity(tab2);
  await expect(a!.page.getByText(line)).toBeVisible({ timeout: 5000 });
  await expect(a!.page.getByRole('button', { name: 'Dùng ở đây' })).toBeVisible();
  await b!.page.waitForTimeout(1500);
  const sb = await state(b!.page);
  expect(sb.players.filter((p: any) => p.id === a!.id)).toHaveLength(1);
  expect(sb.online).toBe(2);
  await evidence(a!.page, 'TC-007', 1);
  // 2. "Dùng ở đây" on tab 1
  await a!.page.getByRole('button', { name: 'Dùng ở đây' }).click();
  await expect(tab2.getByText(line)).toBeVisible({ timeout: 5000 });
  await within(async () => (await state(a!.page)).connection === 'online', 10_000);
  await expect(a!.page.getByText(line)).toHaveCount(0);
  await b!.page.waitForTimeout(1500);
  const sb2 = await state(b!.page);
  expect(sb2.players.filter((p: any) => p.id === a!.id)).toHaveLength(1);
  expect(sb2.online).toBe(2);
  await evidence(tab2, 'TC-007', 2);
});
