import { expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, anchors, closeOpened, evidence, newHv, openTopic, playStage, sameHvOtherDevice, story, waitPhase, youTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.9] [022:AC-14.4] TC-222 airport resumed on another device at the exchange counter', async ({ browser }) => {
  test.setTimeout(240_000);
  // 1. Device A: learn stages 1 – 2, then close.
  const a = await newHv(browser, { viewport: DESKTOP });
  await openTopic(a.page, 'san-bay');
  await playStage(a.page);
  await afterInterlude(a.page);
  await playStage(a.page);
  await afterInterlude(a.page);
  const b = await sameHvOtherDevice(browser, a.ctx, { viewport: DESKTOP });
  await a.page.close();
  // 2. Device B: open S31 Sân bay.
  await openTopic(b.page, 'san-bay');
  await expect(b.page.getByText('Tiếp tục từ chặng 3/4: Mua thẻ SIM')).toBeVisible();
  await b.page.waitForTimeout(1500);
  expect((await story(b.page)).at).toBe('exchange');
  const an = await anchors(b.page);
  expect(youTo(an, 'exchange'), 'chibi at the exchange counter').toBeLessThan(60);
  expect(youTo(an, 'door'), 'not at the entrance').toBeGreaterThan(100);
  await evidence(b.page, 'TC-222', 1);
  // stage 3 starts from there
  await b.page.getByRole('button', { name: 'Nói chuyện với Nhân viên bán thẻ SIM' }).click();
  await waitPhase(b.page, ['stage']);
  expect((await story(b.page)).stage).toBe(3);
  expect((await story(b.page)).at).toBe('sim');
  await evidence(b.page, 'TC-222', 2);
});
