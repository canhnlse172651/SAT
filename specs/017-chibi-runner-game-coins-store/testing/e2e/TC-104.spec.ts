import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.1] TC-104 Chế độ đơn giản: không 3D, "Câu 1/10", 3 nút đáp án, "Kết thúc lượt", câu nghe có "Nghe"', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  let listening = 0;
  for (let attempt = 0; attempt < 3 && listening === 0; attempt++) {
    await openLobby(page);
    const sw = page.getByRole('switch', { name: 'Âm thanh' }).or(page.getByRole('checkbox', { name: 'Âm thanh' }));
    if (!(await sw.isChecked())) await sw.click(); // dạng nghe chỉ có khi bật âm thanh (AC-8.6)
    await play(page, 'Chế độ đơn giản');
    await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.locator('[data-game-state]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Kết thúc lượt' })).toBeVisible();
    await evidence(page, 'TC-104', 1);
    for (let i = 0; i < 10; i++) {
      await expect(page.getByText(`Câu ${i + 1}/10`)).toBeVisible();
      const prompt = page.locator('.simple-run__prompt');
      await expect(prompt).not.toBeEmpty();
      const opts = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
      await expect(opts).toHaveCount(3);
      if ((await prompt.innerText()).includes('Nghe và chọn chữ Hán')) {
        listening++;
        await expect(prompt.getByRole('button', { name: 'Nghe' })).toBeVisible();
        if (listening === 1) await evidence(page, 'TC-104', 2);
      }
      await page.waitForTimeout(1650);
      await opts.first().click();
      await page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ }).click();
    }
    await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
  }
  // VOC30 (the precondition) has no pronunciation audio: a listening question never appears in 3 runs (test-case problem).
  console.log('listening questions seen', listening);
  expect(listening).toBeGreaterThan(0);
});
