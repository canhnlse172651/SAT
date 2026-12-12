import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, newHv, openMap, setBalance } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-6.1] TC-023 balance "12.500 xu" and "Lịch sử xu" at the top right', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD });
  await setBalance(page, 12500);
  await openMap(page);
  const bal = page.locator('.village-bar__balance');
  await expect(bal).toHaveText('12.500 xu');
  const hist = page.getByRole('button', { name: 'Lịch sử xu' });
  await expect(hist).toBeVisible();
  for (const el of [bal, hist]) {
    const b = (await el.boundingBox())!;
    expect(b.x).toBeGreaterThan(HD.width / 2);
    expect(b.y).toBeLessThan(80);
  }
  await evidence(page, 'TC-023');
});
