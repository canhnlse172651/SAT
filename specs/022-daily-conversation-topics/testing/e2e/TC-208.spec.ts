import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, TOPICS, closeOpened, evidence, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

const FROM_MAP = ['sieu-thi-cho', 'tra-sua-ca-phe', 'di-lai', 'benh-vien', 'ngan-hang-buu-dien', 'ga-tau-san-bay', 'san-bay'];

test('[022:AC-27.1] [022:AC-27.2] TC-208 every other topic building opens its S31; old S30 links too; map labels', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. On S26 tap each building in turn.
  for (const id of FROM_MAP) {
    const t = TOPICS.find((x) => x.id === id)!;
    await openMap(page);
    const item = page.getByRole('button', { name: new RegExp(`^${t.name.replace('&', '\\&')} Hôm nay`) });
    await expect(item).toContainText(`Hôm nay 0/${t.n}`);
    await item.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${TOPIC(id)}$`), { timeout: 45_000 });
    await expect(page.getByRole('heading', { level: 1, name: t.title })).toBeVisible();
    await expect(page.getByText(`Chặng 1/${t.n}`, { exact: true })).toBeVisible();
    await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
    await evidence(page, 'TC-208', id);
    await page.getByRole('button', { name: 'Quay lại' }).click();
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  }
  // 2. The old S30 link of situation 1 of every topic 2 – 8: always S31.
  for (const t of TOPICS.filter((x) => x.id !== 'san-bay')) {
    await page.goto(`${TOPIC(t.id)}/1`);
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: t.title })).toBeVisible();
    await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
  }
});
