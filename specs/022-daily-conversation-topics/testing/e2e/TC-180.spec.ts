import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, api, closeOpened, evidence, newHv, story, waitPhase } from './helpers';
import { noV58 } from './v58';

test.afterEach(closeOpened);

test('[022:AC-26.1] TC-180 no "Chọn việc bạn muốn làm." and no all-right choice turn in any topic or old link', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await api(page, 'POST', '/api/conversation/progress/khach-san-3', { mistakes: 0 });
  const links = [
    '/giai-tri/nha-hang',
    ...['khach-san', 'sieu-thi-cho', 'tra-sua-ca-phe', 'di-lai', 'benh-vien', 'ngan-hang-buu-dien', 'ga-tau-san-bay', 'san-bay'].map(TOPIC),
    '/giai-tri/giao-tiep/khach-san/3',
    '/giai-tri/giao-tiep/ngan-hang-buu-dien/2',
    '/giai-tri/giao-tiep/ga-tau-san-bay/1',
  ];
  for (const l of links) {
    await page.goto(l);
    await waitPhase(page, ['await']);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage'], 30_000);
    await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 40_000 });
    const rights = await page.locator('.conv-option[data-right="true"]').count();
    console.log('[TC-180]', l, 'stage', (await story(page)).stage, 'rights', rights);
    expect(rights, l).toBe(1);
    await noV58(page);
  }
  await evidence(page, 'TC-180', 1);
});
