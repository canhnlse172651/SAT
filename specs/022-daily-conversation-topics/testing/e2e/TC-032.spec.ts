import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-6.2] [022:AC-6.3] TC-032 TC-033 a wrong reply: "Chưa đúng" on it, not choosable again, its own hint; the next wrong replaces the hint', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const er = page.locator('.conv-option', { hasText: '二位。' });
  await expect(er).toBeVisible({ timeout: 30_000 });
  // TC-032
  await er.click();
  await expect(er).toHaveAttribute('data-state', 'wrong');
  await expect(er.locator('.conv-option__mark--wrong')).toContainText('Chưa đúng');
  await expect(er).toHaveAttribute('aria-disabled', 'true');
  const hint = page.locator('.conv-hint');
  await expect(hint.locator('.conv-hint__title')).toContainText('Chưa đúng');
  await expect(hint.locator('.conv-hint__text')).toHaveText('Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二.');
  const m1 = (await story(page)).mistakes;
  await er.click({ force: true });
  await page.waitForTimeout(300);
  expect((await story(page)).mistakes, 'a second tap adds nothing').toBe(m1);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(2);
  await evidence(page, 'TC-032', 1);
  // TC-033
  const dish = page.locator('.conv-option', { hasText: '两个菜。' });
  const before = await hint.locator('.conv-hint__text').innerText();
  await dish.click();
  await expect(dish).toHaveAttribute('data-state', 'wrong');
  await expect(hint.locator('.conv-hint__text')).not.toHaveText(before);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(1);
  await expect(page.locator('.conv-option[data-state="open"]')).toContainText('两位。');
  await evidence(page, 'TC-033', 1);
});
