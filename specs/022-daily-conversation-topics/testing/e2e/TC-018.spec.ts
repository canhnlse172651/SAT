import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-3.4] TC-018 old situation links open the topic S31 (not that stage), the URL becomes the topic one', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const cases = [
    ['/giai-tri/giao-tiep/ngan-hang-buu-dien/2', 'ngan-hang-buu-dien', 'Ngân hàng & bưu điện · 银行和邮局 yínháng hé yóujú'],
    ['/giai-tri/giao-tiep/ga-tau-san-bay/3', 'ga-tau-san-bay', 'Ga tàu · 火车站 huǒchēzhàn'],
  ] as const;
  for (const [path, topic, title] of cases) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${TOPIC(topic)}$`));
    await waitPhase(page, ['await']);
    expect((await story(page)).stage, path).toBe(1);
    await expect(page.locator('.story-bar .conv-bar__turn')).toHaveText('Chặng 1/3');
    await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
    await evidence(page, 'TC-018', topic);
  }
});
