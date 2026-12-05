import { expect, test } from '@playwright/test';
import { chatInput, chatTexts, city, closeOpened, evidence, goOffline, openCity, startChat, state, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.5] TC-062 a 6 s loss keeps the private chat on both sides with its messages, and sending goes on', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const msgs = ['Một', 'Hai', 'Ba'];
  for (const m of msgs) {
    await chatInput(a!.page, 'Lê Bích').fill(m);
    await chatInput(a!.page, 'Lê Bích').press('Enter');
    await a!.page.waitForTimeout(1150);
  }
  await expect.poll(() => chatTexts(b!.page)).toEqual(msgs);
  await goOffline(a!);
  await a!.page.waitForTimeout(6000);
  await a!.ctx.setOffline(false);
  await within(async () => (await state(a!.page)).connection === 'online', 15_000);
  expect((await state(a!.page)).chat?.with).toBe(b!.id);
  expect((await state(b!.page)).chat?.ended).toBe(false);
  expect(await chatTexts(a!.page)).toEqual(msgs);
  expect(await chatTexts(b!.page)).toEqual(msgs);
  await chatInput(a!.page, 'Lê Bích').fill('Bốn');
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  await expect.poll(() => chatTexts(b!.page)).toEqual([...msgs, 'Bốn']);
  await evidence(a!.page, 'TC-062', 1);
});
