import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openTopic, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-21.1] TC-200 hotel without WebGL: 2D picture, the no-3D line, the stage still starts', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  // 1. Open S31 Khách sạn.
  await openTopic(page, 'khach-san');
  expect((await story(page)).view).toBe('2d');
  await expect(page.getByText('Thiết bị của bạn không hiển thị được khách sạn 3D. Bạn vẫn học được đầy đủ.', { exact: true })).toBeVisible();
  await expect(page.locator('.story-stage[data-view="2d"]')).toBeVisible();
  await expect(page.locator('.story-name--you')).toBeVisible();
  await expect(page.locator('.story-name--reception')).toHaveText('Lễ tân · 前台 qiántái');
  await evidence(page, 'TC-200', 1);
  // "Nói chuyện với Lễ tân" starts the stage.
  await page.getByRole('button', { name: 'Nói chuyện với Lễ tân' }).click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option').first()).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-200', 2);
});
