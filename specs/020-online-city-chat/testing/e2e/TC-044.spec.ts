import { expect, test } from '@playwright/test';
import { chatInput, city, closeOpened, evidence, openCity, startChat, state, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.3] TC-044 a private message shows as a bubble above the sender for the two only: first 60 characters + "…", 5 s or until the next one', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  for (const hv of [a!, b!, c!]) await openCity(hv.page);
  await startChat(a!, b!);
  const long = 'Một hai ba bốn năm sáu bảy tám chín mười, mười một mười hai mười ba mười bốn mười lăm!!';
  expect([...long].length).toBeGreaterThanOrEqual(80);
  const text = long.slice(0, 80);
  const has = async (p: import('@playwright/test').Page) => (await state(p)).bubbles.includes(a!.id);
  // 1. A sends 80 characters
  await chatInput(a!.page, 'Lê Bích').fill(text);
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  await within(() => has(b!.page), 2000, 20);
  const t0 = Date.now();
  await expect(b!.page.locator('.city-bubble').first()).toHaveText(`${[...text].slice(0, 60).join('')}…`);
  await expect(a!.page.locator('.city-tag--me .city-bubble')).toHaveText(`${[...text].slice(0, 60).join('')}…`);
  await evidence(b!.page, 'TC-044', 1);
  // C sees no bubble
  expect((await state(c!.page)).bubbles).toEqual([]);
  await expect(c!.page.locator('.city-bubble')).toHaveCount(0);
  // 2. lasts ~5 s
  await within(async () => !(await has(b!.page)), 8000, 50);
  const lasted = Date.now() - t0;
  console.log('TC-044 lasted', lasted);
  expect(lasted).toBeGreaterThan(4300);
  expect(lasted).toBeLessThan(6000);
  // 3. the next message after 2 s replaces it
  await chatInput(a!.page, 'Lê Bích').fill('Tin một');
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  await expect(b!.page.locator('.city-bubble').first()).toHaveText('Tin một');
  await b!.page.waitForTimeout(2000);
  await chatInput(a!.page, 'Lê Bích').fill('Tin hai');
  await chatInput(a!.page, 'Lê Bích').press('Enter');
  await expect(b!.page.locator('.city-bubble').first()).toHaveText('Tin hai', { timeout: 1500 });
  await expect(b!.page.locator('.city-bubble')).toHaveCount(1);
  expect((await state(c!.page)).bubbles).toEqual([]);
  await evidence(b!.page, 'TC-044', 2);
});
