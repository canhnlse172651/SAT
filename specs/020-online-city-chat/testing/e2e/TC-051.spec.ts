import { expect, test } from '@playwright/test';
import { channelTexts, city, dismissBoxes, closeOpened, evidence, openCity, sameHv, sayChannel, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-8.2] TC-051 "Tôi đã hiểu" closes the rules box, sending works, and it is not shown again in another browser', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a] } = await city(browser, ['Trần An']);
  await openCity(a!.page, { keepRules: true });
  const box = a!.page.getByRole('dialog', { name: 'Quy tắc trò chuyện' });
  await expect(box).toBeVisible();
  await box.getByRole('button', { name: 'Tôi đã hiểu' }).click();
  await expect(box).toHaveCount(0);
  await dismissBoxes(a!.page); // 023's daily box comes right after the rules box
  await sayChannel(a!.page, 'Đã hiểu quy tắc');
  expect(await channelTexts(a!.page)).toEqual(['Đã hiểu quy tắc']);
  await evidence(a!.page, 'TC-051', 1);
  const other = await sameHv(browser, a!);
  await openCity(other.page, { keepRules: true });
  await other.page.waitForTimeout(2000);
  expect((await state(other.page)).rules).toBe('ok');
  await expect(other.page.getByRole('dialog', { name: 'Quy tắc trò chuyện' })).toHaveCount(0);
  await evidence(other.page, 'TC-051', 2);
});
