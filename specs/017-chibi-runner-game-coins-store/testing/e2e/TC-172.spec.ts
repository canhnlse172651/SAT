import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.2] TC-172 giới tính chọn sẵn theo nhân vật: Nam / Nữ / Chung; nhóm "Nón"', async ({ browser }) => {
  test.setTimeout(90_000);
  for (const [k, fig, want] of [['a', STARTER_FIGURES.male, 'Nam'], ['b', STARTER_FIGURES.female, 'Nữ'], ['c', null, 'Chung']] as const) {
    const { page } = await newHv(browser);
    if (fig) await api(page, 'PUT', '/api/me/figure', fig);
    await page.goto(S24);
    await expect(page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: want })).toHaveAttribute('aria-checked', 'true', { timeout: 20_000 });
    await expect(page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' })).toHaveAttribute('aria-checked', 'true');
    await evidence(page, 'TC-172', k);
  }
});
