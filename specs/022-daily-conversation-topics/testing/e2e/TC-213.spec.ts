import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openTopic, playStory, youTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] [022:AC-11.11] TC-213 Ngân hàng & bưu điện: bank counters, ticket machine, post counter', async ({ browser }) => {
  test.setTimeout(360_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. Open S31 (2 glass counters 银行, ticket machine, benches, green post counter 邮局 with scale and mailbox, steps + columns, ATM: picture).
  await openTopic(page, 'ngan-hang-buu-dien');
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-213', 1);
  // 2. Learn the 3 stages.
  const seen = await playStory(page, 'TC-213', 3);
  expect(seen.talk).toEqual(['Nói chuyện với Nhân viên ngân hàng', 'Nói chuyện với Nhân viên ngân hàng', 'Nói chuyện với Nhân viên bưu điện']);
  expect(youTo(seen.endA[0], 'chairs'), 'chibi on the waiting chairs after interlude 1').toBeLessThan(80);
  // interlude 2: carries the gift box over to the post counter next door — ends at the post counter, not the bank counter
  expect(youTo(seen.endA[1], 'post'), 'interlude 2 ends nearer the post counter than the bank counter').toBeLessThan(youTo(seen.endA[1], 'bank'));
  expect(youTo(seen.endA[1], 'post'), 'interlude 2 ends nearer the post counter than it started').toBeLessThan(youTo(seen.startA[1], 'post') - 40);
});
