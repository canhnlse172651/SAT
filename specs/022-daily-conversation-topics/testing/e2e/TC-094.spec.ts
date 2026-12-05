/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, nameVisibility, seedHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.3] TC-094 the HV own chibi with ring and "Bạn", companion, ≥ 2 guests, staff with their names', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await', 'finished', 'review']);
  await page.waitForTimeout(1500);
  const a = await anchors(page);
  console.log('[TC-094] actors', Object.keys(a).filter((k) => !k.startsWith('meet:')).join(','));
  for (const who of ['you', 'friend', 'waiter', 'chef', 'cashier']) expect(a[who], who).toBeTruthy();
  expect(Object.keys(a).filter((k) => /^guest/.test(k)).length).toBeGreaterThanOrEqual(2);
  await expect(page.locator('.story-you, .story-name--you').filter({ hasText: 'Bạn' }).first()).toBeVisible();
  const names = Object.fromEntries(
    await page.locator('.story-name').evaluateAll((els) => els.map((e) => [Array.from(e.classList).find((c) => c.startsWith('story-name--'))?.slice(12), (e.textContent ?? '').replace(/\s+/g, ' ').trim()])),
  );
  console.log('[TC-094] names', JSON.stringify(names), JSON.stringify(await nameVisibility(page)));
  expect(names.waiter).toBe('Phục vụ · 服务员 fúwùyuán');
  expect(names.chef).toBe('Đầu bếp · 厨师 chúshī');
  expect(names.cashier).toBe('Thu ngân · 收银员 shōuyínyuán');
  await page.locator('.story-stage').screenshot({ path: `${process.env.QA_SHOTS ?? '.'}/TC-094-scene.png` }).catch(() => undefined);
  await evidence(page, 'TC-094', 1);
});
