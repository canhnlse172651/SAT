import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, historyText, playStage, seedHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-5.1] TC-026 Ngân hàng stage 1 follows script 7.1 in order, each line Hanzi + toned pinyin + meaning; waits at each HV turn', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(page, ['await', 'finished', 'review']);
  if ((await story(page)).phase !== 'await' || (await story(page)).stage !== 1) {
    await page.getByRole('button', { name: 'Tùy chọn' }).click();
    await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
    const ok = page.getByRole('button', { name: 'Bắt đầu lại', exact: true });
    if (await ok.isVisible().catch(() => false)) await ok.click();
    await waitPhase(page, ['await']);
  }
  // "Nghĩa" on
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  const meaning = page.getByRole('switch', { name: 'Nghĩa' });
  if ((await meaning.getAttribute('aria-checked')) !== 'true') await meaning.click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  // the story stops at an HV turn until the right reply is chosen
  await expect(page.locator('.conv-option[data-state="open"]').first()).toBeVisible({ timeout: 30_000 });
  const t1 = (await story(page)).turn;
  await page.waitForTimeout(3000);
  expect((await story(page)).turn, 'still waiting at the turn').toBe(t1);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3);
  await playStage(page);
  const h = await historyText(page);
  await evidence(page, 'TC-026', 1);
  // the 7.1 flow (§7): change USD into RMB → today's rate → passport + amount → count the money, thanks
  const order = ['美元换人民币', '一美元换多少', '护照', '谢谢'].map((w) => h.indexOf(w));
  for (const i of order) expect(i, `${order}`).toBeGreaterThanOrEqual(0);
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  // every line: Hanzi + tone-marked pinyin + meaning
  const lines = page.locator('.story-history__line');
  const n = await lines.count();
  expect(n).toBeGreaterThan(4);
  for (let i = 0; i < n; i++) {
    const l = lines.nth(i);
    await expect(l.locator('.story-line__han')).not.toBeEmpty();
    await expect(l.locator('.story-line__py')).toHaveText(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/);
    await expect(l.locator('.story-line__vi')).not.toBeEmpty();
  }
});
