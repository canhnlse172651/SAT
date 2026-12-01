import { expect, test } from '@playwright/test';
import { HD, PRAYERS, closeOpened, evidence, gv, kneelingHv, myPrayers, openPrayer, panelMessage, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-8.1] TC-050 a rude word is recorded word for word (no "***"), T29 shows it word for word', async ({ browser }) => {
  test.setTimeout(120_000);
  const hv = await kneelingHv(browser, { viewport: HD });
  const { page } = hv;
  // 1. Gửi "đồ ngốc"
  await openPrayer(page);
  await prayerField(page).fill('đồ ngốc');
  await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  await expect(panelMessage(page)).toHaveText('Lời cầu nguyện của bạn đã được gửi.');
  expect((await myPrayers(page)).map((p) => p.text)).toEqual(['đồ ngốc']);
  // T29 (Cô Lan): the HV's row shows the text word for word
  const g = await gv(browser);
  await g.page.goto(PRAYERS);
  await g.page.getByRole('searchbox', { name: 'Tìm theo nội dung hoặc tên học viên' }).fill(hv.name);
  const row = g.page.locator('tbody tr').filter({ hasText: hv.name });
  await expect(row).toHaveCount(1);
  await expect(row.locator('.prayers-text')).toHaveText('đồ ngốc');
  await expect(row).not.toContainText('***');
  await evidence(g.page, 'TC-050', 1);
});
