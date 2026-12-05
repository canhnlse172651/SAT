import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-7.2] TC-037 defaults Pinyin on / Nghĩa off on a new device, the choice is kept for every story', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  const py = page.getByRole('switch', { name: 'Pinyin' });
  const vi = page.getByRole('switch', { name: 'Nghĩa' });
  await expect(py).toHaveAttribute('aria-checked', 'true');
  await expect(vi).toHaveAttribute('aria-checked', 'false');
  await py.click();
  await vi.click();
  await evidence(page, 'TC-037', 1);
  await page.goto(TOPIC('san-bay'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Pinyin' })).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByRole('switch', { name: 'Nghĩa' })).toHaveAttribute('aria-checked', 'true');
  await evidence(page, 'TC-037', 2);
});
