import { expect, test } from '@playwright/test';
import { channelInput, channelTexts, city, closeOpened, evidence, openChannel, openCity, panel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-5.4] TC-031 rate limit: a 2nd message within 1 s and a 21st within a minute are refused with the wait (seconds rounded up), the text stays, refused ones do not count', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  // 1. two messages 0,3 s apart (A)
  await openCity(a!.page);
  await openChannel(a!.page);
  const inA = channelInput(a!.page);
  await inA.fill('Một');
  await inA.press('Enter');
  await expect(inA).toHaveValue('');
  await a!.page.waitForTimeout(300);
  await inA.fill('Hai');
  await inA.press('Enter');
  await expect(panel(a!.page).getByText('Bạn gửi tin nhắn quá nhanh. Vui lòng chờ 1 giây.')).toBeVisible();
  await expect(inA).toHaveValue('Hai');
  expect(await channelTexts(a!.page)).toEqual(['Một']);
  await evidence(a!.page, 'TC-031', 1);
  // 2. twenty messages 1,1 s apart, then a 21st (B, a fresh minute)
  await openCity(b!.page);
  await openChannel(b!.page);
  const inB = channelInput(b!.page);
  const t0 = Date.now();
  for (let i = 1; i <= 20; i++) {
    await inB.fill(`Tin ${i}`);
    await inB.press('Enter');
    await expect(inB).toHaveValue('', { timeout: 3000 });
    await b!.page.waitForTimeout(1100);
  }
  await inB.fill('Tin 21');
  await inB.press('Enter');
  const line = panel(b!.page).getByText(/^Bạn gửi tin nhắn quá nhanh\. Vui lòng chờ \d+ giây\.$/);
  await expect(line).toBeVisible();
  const shown = Number((await line.innerText()).match(/chờ (\d+) giây/)![1]);
  const expected = Math.ceil((60_000 - (Date.now() - t0)) / 1000);
  console.log('TC-031 wait', shown, expected);
  expect(Math.abs(shown - expected)).toBeLessThanOrEqual(2);
  await expect(inB).toHaveValue('Tin 21');
  await evidence(b!.page, 'TC-031', 2);
  // refused attempts do not count: once the shown wait is over, the message goes through
  await inB.press('Enter');
  await b!.page.waitForTimeout(shown * 1000 + 1500);
  await inB.press('Enter');
  await expect(inB).toHaveValue('', { timeout: 5000 });
  await expect.poll(async () => (await channelTexts(b!.page)).filter((t) => t.startsWith('Tin ')).length).toBe(21);
});
