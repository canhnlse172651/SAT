import { expect, test } from '@playwright/test';
import { chatInput, chatList, city, closeOpened, evidence, openCity, seen, startChat, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.2] TC-043 private messages reach both panels within 1 s with HH:mm; own on the right in a green bubble without a visible name, the other\'s on the left with avatar + Họ tên', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const send = async (from: typeof a, to: typeof b, other: string, text: string) => {
    await chatInput(from!.page, other).fill(text);
    await chatInput(from!.page, other).press('Enter');
    const t = await within(async () => (await chatList(to!.page).last().locator('.city-message__text').innerText().catch(() => '')) === text, 3000, 20);
    expect(t, `${text} on the other side`).toBeLessThanOrEqual(1000);
    await expect(chatList(from!.page).last().locator('.city-message__text')).toHaveText(text);
  };
  await send(a, b, 'Lê Bích', '你好!');
  await b!.page.waitForTimeout(1100);
  await send(b, a, 'Trần An', 'Chào bạn');
  for (const [p, mineText, otherText, otherName, n] of [[a!.page, '你好!', 'Chào bạn', 'Lê Bích', 1], [b!.page, 'Chào bạn', '你好!', 'Trần An', 2]] as const) {
    const mine = chatList(p).filter({ hasText: mineText });
    const theirs = chatList(p).filter({ hasText: otherText });
    await expect(mine).toHaveClass(/city-message--mine/);
    expect(await seen(mine.locator('.city-message__meta'))).toMatch(/^\d{2}:\d{2}$/);
    await expect(mine.locator('.city-avatar')).toHaveCount(0);
    const bg = await mine.locator('.city-message__text').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).toBe('rgb(196, 231, 143)');
    expect(await seen(theirs.locator('.city-message__meta'))).toMatch(new RegExp(`^${otherName}\\s*·\\s*\\d{2}:\\d{2}$`));
    await expect(theirs.locator('.city-avatar')).toHaveCount(1);
    const box = (await p.locator('#city-tabpanel-chat').boundingBox())!;
    const mb = (await mine.locator('.city-message__text').boundingBox())!;
    const tb = (await theirs.locator('.city-message__text').boundingBox())!;
    expect(mb.x + mb.width, 'own on the right').toBeGreaterThan(box.x + box.width * 0.75);
    expect(tb.x, 'other on the left').toBeLessThan(box.x + box.width * 0.35);
    await evidence(p, 'TC-043', n);
  }
});
