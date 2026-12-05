import { expect, test } from '@playwright/test';
import { STARTER_FIGURES, encodeFigure } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.4] TC-163 nhân vật lưu từ trước V26-25 đang mặc Mũ len, Giày da: hai món "Đã sở hữu" ở S24', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page, id } = await newHv(browser);
  // a v1 (10-character) code as the previous image stored it, through 011's dev helper (clears the conversion marker)
  const legacy = encodeFigure({ ...STARTER_FIGURES.female, hat: 'beanie', shoes: 'leather' } as never).slice(0, 10);
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: legacy }, 204);
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Chung' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  await expect(shelf.getByRole('button', { name: /^Mũ len,/ })).toHaveAttribute('aria-label', /^Mũ len, Đã sở hữu/);
  await evidence(page, 'TC-163', 1);
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await expect(shelf.getByRole('button', { name: /^Giày da,/ })).toHaveAttribute('aria-label', /^Giày da, Đã sở hữu/);
  await evidence(page, 'TC-163', 2);
});
