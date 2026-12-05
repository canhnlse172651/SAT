import { expect, test } from '@playwright/test';
import { channelInput, channelTexts, city, closeOpened, evidence, openChannel, openCity, sendButton } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-13.7] TC-102 input row: dark pill "Nhập tin nhắn…" with nothing inside, a round paper-plane-only "Gửi" on the right (tooltip / name "Gửi"), "0/200" just below; Enter and the button both send', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a] } = await city(browser, ['Trần An']);
  await openCity(a!.page);
  await openChannel(a!.page);
  const input = channelInput(a!.page);
  // 1.
  await expect(input).toHaveAttribute('placeholder', 'Nhập tin nhắn…');
  const st = await input.evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, r: parseFloat(getComputedStyle(el).borderTopLeftRadius), h: el.getBoundingClientRect().height }));
  const [r0 = 0, g0 = 0, b0 = 0, a0 = 1] = (st.bg.match(/[\d.]+/g) ?? []).map(Number);
  // seen over the panel's dark background rgb(28, 32, 22)
  const lum = (r0 * a0 + 28 * (1 - a0) + g0 * a0 + 32 * (1 - a0) + b0 * a0 + 22 * (1 - a0)) / 3;
  expect(lum, `dark ${st.bg}`).toBeLessThan(100);
  expect(st.r, 'pill').toBeGreaterThanOrEqual(st.h / 2 - 2);
  const ib = (await input.boundingBox())!;
  const inside = await a!.page.locator('#city-tabpanel-channel .city-input button').evaluateAll((els, b) => els.filter((e) => {
    const r = e.getBoundingClientRect();
    return r.x >= b.x && r.x + r.width <= b.x + b.width && r.y >= b.y && r.y + r.height <= b.y + b.height;
  }).length, ib);
  expect(inside, 'no button inside the input').toBe(0);
  await expect(a!.page.locator('#city-tabpanel-channel .city-input').getByRole('button', { name: /cảm xúc|emoji/i })).toHaveCount(0);
  const sb = (await sendButton(a!.page).boundingBox())!;
  expect(sb.x).toBeGreaterThanOrEqual(ib.x + ib.width - 1);
  expect(Math.abs(sb.width - sb.height)).toBeLessThanOrEqual(2);
  // only the paper-plane icon is drawn: no text besides the hover tooltip (.city-tip)
  expect(await sendButton(a!.page).evaluate((el) => { const c = el.cloneNode(true) as HTMLElement; c.querySelectorAll('.city-tip').forEach((n) => n.remove()); return (c.textContent ?? '').trim(); })).toBe('');
  await expect(sendButton(a!.page).locator('svg')).toHaveCount(1);
  const cb = (await a!.page.locator('#city-tabpanel-channel .city-input__count').boundingBox())!;
  expect(cb.y).toBeGreaterThanOrEqual(ib.y + ib.height - 1);
  expect(cb.y - (ib.y + ib.height)).toBeLessThan(20);
  await expect(a!.page.locator('#city-tabpanel-channel .city-input__count')).toHaveText('0/200');
  // 2.
  await sendButton(a!.page).hover();
  await expect(sendButton(a!.page).locator('.city-tip')).toHaveText('Gửi');
  await expect(sendButton(a!.page)).toHaveAccessibleName('Gửi');
  await evidence(a!.page, 'TC-102', 1);
  // 3.
  await input.fill('xin chào');
  await input.press('Enter');
  await expect(input).toHaveValue('');
  await a!.page.waitForTimeout(1150);
  await input.fill('lần hai');
  await sendButton(a!.page).click();
  await expect(input).toHaveValue('');
  await expect.poll(() => channelTexts(a!.page)).toEqual(['xin chào', 'lần hai']);
});
