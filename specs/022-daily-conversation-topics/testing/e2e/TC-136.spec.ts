import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-11.2] TC-136 Khách sạn stage 1: the stage context right before the first line 您好！欢迎光临。请问有什么可以帮您？; Hanzi, pinyin, meaning everywhere', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  expect(await setOption(page, 'Nghĩa', true)).toBe(true);
  expect((await story(page)).stage).toBe(1);
  const ctx = (await page.locator('.story-panel__context').innerText()).trim();
  const sentences = ctx.split(/(?<=[.!?…])\s+/).filter((s) => s.trim());
  console.log('[TC-136] context', JSON.stringify(ctx), sentences.length);
  expect(sentences.length).toBeGreaterThanOrEqual(1);
  expect(sentences.length).toBeLessThanOrEqual(2);
  expect(/[一-鿿]/.test(ctx), 'Vietnamese context').toBe(false);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  const first = page.locator('.story-bubble').first();
  await expect(first.locator('.story-line__han')).toHaveText('您好！欢迎光临。请问有什么可以帮您？', { timeout: 20_000 });
  await expect(first.locator('.story-line__who')).toContainText('Lễ tân');
  // every line and option of the stage: Hanzi + pinyin + meaning
  let turns = 0;
  for (let i = 0; i < 200; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== 1) break;
    if (await page.getByText(/^Đã xong chặng 1\//).isVisible().catch(() => false)) break;
    const b = page.locator('.story-bubble').first();
    if (await b.isVisible().catch(() => false)) {
      await expect(b.locator('.story-line__han')).not.toBeEmpty();
      await expect(b.locator('.story-line__py')).not.toBeEmpty();
      await expect(b.locator('.story-line__vi')).not.toBeEmpty();
    }
    const opts = page.locator('.conv-option[data-state="open"]');
    if ((await opts.count()) === 3) {
      for (const o of await opts.all()) {
        await expect(o.locator('.conv-option__han')).not.toBeEmpty();
        await expect(o.locator('.conv-option__py')).not.toBeEmpty();
        await expect(o.locator('.conv-option__vi')).not.toBeEmpty();
      }
      turns++;
      await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
    }
    await page.waitForTimeout(250);
  }
  expect(turns).toBeGreaterThan(0);
  await evidence(page, 'TC-136', 1);
});
