import { expect, test } from '@playwright/test';
import { PHONE, claim, closeOpened, evidence, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-11.1] TC-053 "Lịch sử xu": the 4 mission lines with "+{x} xu", "dd/MM/yyyy HH:mm" and "Số dư {n} xu"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@benh-vien', 'temple', 'quiz-1'], [3, 2, 1]);
  for (const s of ['easy', 'medium', 'hard', 'bonus']) expect((await claim(page, s)).status).toBe(200);
  await openMap(page);
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(sheet).toBeVisible();
  const text = (await sheet.innerText()).replace(/\s+/g, ' ');
  console.log(text);
  const lines: [string, string, number][] = [
    ['Nhiệm vụ hằng ngày: Hoàn thành chủ đề Bệnh viện & nhà thuốc', '+50 xu', 50],
    ['Nhiệm vụ hằng ngày: Cầu nguyện và cúng dường ở Chùa', '+40 xu', 90],
    ['Nhiệm vụ hằng ngày: Chơi 1 lượt AI là triệu phú', '+30 xu', 120],
    ['Thưởng hoàn thành 3 nhiệm vụ', '+50 xu', 170],
  ];
  for (const [label, amount, bal] of lines) {
    const item = sheet.locator('li').filter({ hasText: label });
    await expect(item, label).toHaveCount(1);
    const t = (await item.innerText()).replace(/\s+/g, ' ');
    expect(t, label).toContain(amount);
    expect(t, label).toMatch(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/);
    expect(t, label).toContain(`Số dư ${bal} xu`);
  }
  await evidence(page, 'TC-053', 1);
});
