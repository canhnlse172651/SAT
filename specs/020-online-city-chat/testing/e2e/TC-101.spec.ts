import { expect, test } from '@playwright/test';
import { contrast } from './a11y';
import { channelList, chatInput, chatList, chatTab, city, closeOpened, evidence, openChannel, openCity, sameHv, sayChannel, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-13.6] TC-101 avatars: pale circle with the first letter of the given name ("L", "Đ", "Á"), hidden from screen readers, one colour per HV everywhere, letter contrast ≥ 4,5:1', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, long, duc, anh] } = await city(browser, ['Trần An', 'Trần Bảo Long', 'Lê Văn Đức', 'Phạm Ánh']);
  for (const hv of [long!, duc!, anh!]) {
    await openCity(hv.page);
    await sayChannel(hv.page, `Tin của ${hv.name}`);
  }
  await openCity(a!.page);
  await openChannel(a!.page);
  const items = channelList(a!.page);
  await expect(items).toHaveCount(3);
  const read = async (li: import('@playwright/test').Locator) =>
    li.locator('.city-avatar').evaluate((el) => ({
      text: (el.textContent ?? '').trim(),
      hidden: el.getAttribute('aria-hidden'),
      bg: getComputedStyle(el).backgroundColor,
      fg: getComputedStyle(el).color,
    }));
  const first = [];
  for (let i = 0; i < 3; i++) first.push(await read(items.nth(i)));
  expect(first.map((x) => x.text)).toEqual(['L', 'Đ', 'Á']);
  for (const x of first) {
    expect(x.hidden).toBe('true');
    const lum = (x.bg.match(/\d+/g) ?? []).slice(0, 3).map(Number).reduce((s, v) => s + v, 0) / 3;
    expect(lum, `pale ${x.bg}`).toBeGreaterThan(170);
    expect(contrast(x.fg, x.bg), `${x.fg} on ${x.bg}`).toBeGreaterThanOrEqual(4.5);
  }
  await evidence(a!.page, 'TC-101', 1);
  // 2. Đức in the private tab, after a reload and in another browser: same colour
  await startChat(a!, duc!);
  await chatInput(duc!.page, 'Trần An').fill('Chào An');
  await chatInput(duc!.page, 'Trần An').press('Enter');
  await chatTab(a!.page).click();
  await expect(chatList(a!.page)).toHaveCount(1);
  expect((await read(chatList(a!.page).first())).bg).toBe(first[1]!.bg);
  await a!.page.reload();
  await openCity(a!.page);
  await openChannel(a!.page);
  expect((await read(channelList(a!.page).nth(1))).bg).toBe(first[1]!.bg);
  const a2 = await sameHv(browser, a!);
  await openCity(a2.page);
  await openChannel(a2.page);
  for (let i = 0; i < 3; i++) expect((await read(channelList(a2.page).nth(i))).bg).toBe(first[i]!.bg);
});
