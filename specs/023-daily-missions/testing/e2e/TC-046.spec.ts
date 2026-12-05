import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-9.2] TC-046 all 3 done, none claimed: the bonus row is "Hoàn thành" + "Nhận thưởng" at once', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@sieu-thi-cho', 'temple', 'run-1'], [3, 2, 1]);
  await openMap(page);
  await openPanel(page);
  const b = row(page, 'bonus');
  await expect(b).toHaveAttribute('data-state', 'done');
  await expect(b.locator('.mission-row__state')).toHaveText('Hoàn thành');
  await expect(b.getByRole('button', { name: 'Nhận thưởng' })).toBeEnabled();
  for (const id of ['topic@sieu-thi-cho', 'temple', 'run-1']) await expect(row(page, id)).toHaveAttribute('data-state', 'done');
  await evidence(page, 'TC-046', 1);
});
