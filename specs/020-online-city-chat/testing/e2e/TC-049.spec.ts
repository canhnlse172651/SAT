import { expect, test } from '@playwright/test';
import { chatInput, chatTexts, city, closeOpened, evidence, findInDb, menu, openCity, optionsButton, sameHv, serverLog, startChat, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.8] TC-049 an ended private chat is gone for good: not after a reload, not on another device, 0 records in MongoDB, 0 log lines with its content', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const tag = `riengtu${Date.now()}`;
  const msgs = [1, 2, 3, 4, 5].map((i) => `${tag} số ${i}`);
  for (let i = 0; i < 5; i++) {
    const [from, other] = i % 2 ? [b!, 'Trần An'] : [a!, 'Lê Bích'];
    await chatInput(from.page, other).fill(msgs[i]!);
    await chatInput(from.page, other).press('Enter');
    await from.page.waitForTimeout(1150);
  }
  await expect.poll(() => chatTexts(a!.page)).toEqual(msgs);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Kết thúc' }).click();
  await a!.page.getByRole('alertdialog').getByRole('button', { name: 'Kết thúc' }).click();
  await expect.poll(async () => (await state(a!.page)).chat).toBeNull();
  // 1. A reloads S26
  await a!.page.reload();
  await openCity(a!.page);
  expect(await a!.page.locator('body').innerText()).not.toContain(tag);
  // 2. B on another device
  const b2 = await sameHv(browser, b!);
  await openCity(b2.page);
  expect(await b2.page.locator('body').innerText()).not.toContain(tag);
  expect((await state(b2.page)).chat).toBeNull();
  await evidence(b2.page, 'TC-049', 1);
  // 3. MongoDB and the server log
  expect(await findInDb(tag)).toEqual([]);
  const log = await serverLog();
  expect(log.length).toBeGreaterThan(0);
  expect(log).not.toContain(tag);
});
