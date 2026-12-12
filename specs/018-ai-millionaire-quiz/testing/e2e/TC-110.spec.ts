import { expect, test } from '@playwright/test';
import { answerBtn, api, btn, closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-16.6] TC-110 "Đóng", Esc, bấm ra ngoài: hộp đóng, không trợ giúp nào được dùng, tiêu điểm về "Trợ giúp"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  const d = page.getByRole('dialog', { name: 'Trợ giúp' });
  const help = btn(page, 'Trợ giúp');
  const closers: [string, () => Promise<void>][] = [
    ['Đóng', () => d.getByRole('button', { name: 'Đóng' }).click()],
    ['Esc', () => page.keyboard.press('Escape')],
    ['ngoài', async () => {
      const b = (await d.boundingBox())!;
      const vp = page.viewportSize()!;
      await page.mouse.click(vp.width / 2, Math.max(5, b.y - 20));
    }],
  ];
  for (const [n, close] of closers) {
    await help.click();
    await expect(d).toBeVisible();
    await close();
    await expect(d, n).toHaveCount(0);
    await expect(help, n).toBeFocused();
    for (let x = 0; x < 4; x++) await expect(answerBtn(page, x)).toBeVisible();
    const r = (await api(page, 'GET', '/api/game/quiz')).round;
    expect({ f: r.fiftyUsed, s: r.skipUsed, g: r.question.graded }, n).toEqual({ f: false, s: false, g: null });
  }
  await evidence(page, 'TC-110', 1);
});
