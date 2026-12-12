import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, openPrayer, prayerBox } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.4] TC-043 an empty box closes at once on a tap outside it', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD });
  await openPrayer(page);
  const b = (await prayerBox(page).boundingBox())!;
  // 1. Chạm ra ngoài hộp (khoảng trống bên trái hộp)
  await page.mouse.click(Math.max(8, b.x / 2), b.y + b.height / 2);
  await expect(prayerBox(page)).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await evidence(page, 'TC-043', 1);
});
