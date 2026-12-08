import { expect, test } from '@playwright/test';
import {
  DESKTOP,
  anchors,
  closeOpened,
  evidence,
  nameVisibility,
  newHv,
  openTopic,
  stagesViaApi,
  story,
  waitPhase,
} from './helpers';

test.afterEach(closeOpened);

const view = '3d';
test(`[022:AC-15.9] TC-220 room service on the phone at stage 4: no figure, marker on the phone, name rule, live region (${view})`, async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'khach-san', 3);
  await openTopic(page, 'khach-san');
  await page.waitForTimeout(1200);
  // 1. Before the stage: no figure for "Phục vụ phòng (qua điện thoại)" (the caller anchor sits on the phone); the marker at the phone; meeting point "Điện thoại cạnh giường".
  const a = await anchors(page);
  expect(a.roomService.x).toBe(a.receptionPhone.x);
  expect(
    Math.hypot(a.roomService.x - a['meet:phone'].x, a.roomService.y - a['meet:phone'].y),
    'caller anchored at the phone',
  ).toBeLessThan(60);
  await expect(
    page.getByText(
      'Tiếp theo: nói chuyện với Phục vụ phòng (qua điện thoại) ở Điện thoại cạnh giường.',
    ),
  ).toBeVisible();
  await expect(page.locator('.story-marker')).toBeVisible();
  expect((await nameVisibility(page)).roomService).toBe(true);
  await expect(page.locator('.story-name--roomService')).toHaveText(
    'Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān',
  );
  await evidence(page, 'TC-220', `1-${view}`);
  // 2. Learn the stage, following the live region.
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ phòng (qua điện thoại)' }).click();
  await waitPhase(page, ['stage']);
  const bubble = page.locator('.story-bubble');
  await expect(bubble).toHaveAttribute('data-speaker', 'roomService', { timeout: 15_000 });
  await expect
    .poll(
      async () => (await page.locator('[aria-live], [role="status"]').allInnerTexts()).join(' | '),
      { timeout: 10_000 },
    )
    .toContain('Phục vụ phòng (qua điện thoại)');
  expect((await nameVisibility(page)).roomService).toBe(true);
  const right = page.locator('.conv-option[data-right="true"][data-state="open"]').first();
  await expect(right).toBeVisible({ timeout: 15_000 });
  await right.click();
  await expect(bubble).toHaveAttribute('data-speaker', 'you');
  expect(
    (await nameVisibility(page)).roomService,
    "name hidden while the latest line is the HV's",
  ).toBe(false);
  await evidence(page, 'TC-220', `2-${view}`);
});
