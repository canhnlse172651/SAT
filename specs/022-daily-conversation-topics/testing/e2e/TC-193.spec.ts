import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, TOPICS, closeOpened, evidence, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-27.3] [022:AC-1.5] TC-193 no topic is left unswitched: every S29 / S30 link of topics 2 – 9 opens S31, topic 9 has no situation 1 (A05)', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. Every topic's S29 link and the S30 link of its situation 1.
  for (const t of TOPICS)
    for (const path of [TOPIC(t.id), `${TOPIC(t.id)}/1`]) {
      await page.goto(path);
      if (t.id === 'san-bay' && path.endsWith('/1')) {
        // Topic 9 has no situations (AC-27.6): /san-bay/1 is the S30 of a situation not in the table → A05 (AC-1.5).
        await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible();
        await expect(page.locator('[data-screen="S31"]'), path).toHaveCount(0);
        await evidence(page, 'TC-193', 'san-bay-1');
      } else {
        await expect.soft(page.locator('[data-screen="S31"]'), path).toBeVisible();
        await expect.soft(page.getByRole('heading', { level: 1, name: t.title }), path).toBeVisible();
      }
      await expect(page.locator('[data-screen="S29"], [data-screen="S30"]'), path).toHaveCount(0);
    }
  // The S26 labels are "Hôm nay {k}/{n}".
  await openMap(page);
  for (const t of TOPICS)
    await expect(page.getByRole('button', { name: `${t.name} Hôm nay 0/${t.n}.`, exact: false }).first()).toBeAttached();
  await evidence(page, 'TC-193', 1);
});
