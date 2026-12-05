/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { SCRIPTS } from '../../../../packages/shared/src/conversation/scripts';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';
import { noV58 } from './v58';

test.afterEach(closeOpened);

test('[022:AC-25.1] TC-175 Ngân hàng stage 1 opens with its stage context and the first line of 7.1 — no common opening; the old S30 link opens S31', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(page, ['await']);
  expect((await story(page)).stage).toBe(1);
  await expect(page.locator('.story-panel__context')).not.toBeEmpty();
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  const first = (SCRIPTS['ngan-hang-buu-dien-1'] as any).lines[0].hanzi as string;
  await expect(page.locator('.story-bubble .story-line__han').first()).toHaveText(first, { timeout: 20_000 });
  await noV58(page);
  await evidence(page, 'TC-175', 1);
  // 2. the old S30 link
  await page.goto('/giai-tri/giao-tiep/ngan-hang-buu-dien/1');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ngan-hang-buu-dien')}$`));
});
