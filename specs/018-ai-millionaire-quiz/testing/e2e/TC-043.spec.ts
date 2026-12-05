import { expect, test } from '@playwright/test';
import { answerBtn, btn, closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-7.1] TC-043 Bảng câu hỏi: "Câu 1/20", "Sai 0/2", "Cược: 50 xu", đồng hồ 30, đáp án 2×2, "Trợ giúp" góc trên phải', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 50);
  for (const t of ['Câu 1/20', 'Sai 0/2', 'Cược: 50 xu']) await expect(page.getByText(t, { exact: true })).toBeVisible();
  const timer = page.locator('.quiz-timer');
  const t0 = Number(await timer.innerText());
  expect(t0).toBeGreaterThanOrEqual(29);
  expect(t0).toBeLessThanOrEqual(30);
  await expect(page.locator('.quiz-bar')).toBeVisible();
  const boxes = [];
  for (let k = 0; k < 4; k++) {
    await expect(answerBtn(page, k)).toHaveText(new RegExp(`^${'ABCD'[k]}: \\S`));
    boxes.push((await answerBtn(page, k).boundingBox())!);
  }
  const [a, b, c, d] = boxes as [any, any, any, any];
  expect(Math.abs(a.y - b.y)).toBeLessThan(2);
  expect(Math.abs(c.y - d.y)).toBeLessThan(2);
  expect(c.y).toBeGreaterThan(a.y + a.height - 2);
  expect(b.x).toBeGreaterThan(a.x + a.width - 2);
  expect(Math.abs(a.x - c.x)).toBeLessThan(2);
  const panel = (await page.locator('.quiz__panel').boundingBox())!;
  const help = (await btn(page, 'Trợ giúp').boundingBox())!;
  expect(help.x + help.width).toBeGreaterThan(panel.x + panel.width * 0.75);
  expect(help.y).toBeLessThan(panel.y + panel.height * 0.25);
  await expect(page.getByRole('button', { name: 'Âm thanh' })).toBeVisible();
  await expect(btn(page, 'Dừng chơi')).toBeVisible();
  await expect(page.locator('.quiz-panel__foot').getByRole('button', { name: /50:50/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '50:50' })).toHaveCount(0);
  await evidence(page, 'TC-043', 1);
});
