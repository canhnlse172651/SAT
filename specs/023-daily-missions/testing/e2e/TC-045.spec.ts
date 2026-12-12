import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-9.1] TC-045 the bonus row "Hoàn thành cả 3 nhiệm vụ" "+50 xu" "1/3" has no button', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(page);
  await openPanel(page);
  const b = row(page, 'bonus');
  await expect(b.locator('.mission-row__name')).toHaveText('Hoàn thành cả 3 nhiệm vụ');
  await expect(b.locator('.mission-row__xu')).toHaveText('+50 xu');
  await expect(b.locator('.mission-row__count')).toHaveText('1/3');
  await expect(b.getByRole('button')).toHaveCount(0);
  await expect(b).toHaveAttribute('data-state', 'locked');
  await evidence(page, 'TC-045', 1);
});
