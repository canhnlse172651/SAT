import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-4.1] TC-021 old S30 links: S31 bar "{tên} · {chữ Hán} {pinyin}" + "Chặng {s}/{n}", no "Lượt", no situation title', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  const cases = [
    ['/giai-tri/giao-tiep/khach-san/1', 'Khách sạn · 酒店 jiǔdiàn', 5],
    ['/giai-tri/giao-tiep/sieu-thi-cho/2', 'Siêu thị & chợ · 超市和市场 chāoshì hé shìchǎng', 3],
  ] as const;
  for (const [path, title, n] of cases) {
    await page.goto(path);
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    const bar = page.locator('.story-bar');
    await expect(bar.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(bar.locator('.conv-bar__turn')).toHaveText(new RegExp(`^Chặng \\d/${n}$`));
    const text = (await bar.innerText()).replace(/\s+/g, ' ');
    expect(text).not.toMatch(/Lượt/);
    // no "{tên tình huống} · {tên chủ đề}" line: the topic name appears only at the start of the title
    expect(text.split(title.split(' · ')[0]!).length - 1, 'topic name once').toBe(1);
    await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
    await evidence(page, 'TC-021', n);
  }
});
