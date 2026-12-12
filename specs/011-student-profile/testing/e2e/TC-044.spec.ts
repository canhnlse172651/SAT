// Leaving the default figure: the Nữ starter set, basic choices one by one, base switch, "Hủy thay đổi".
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import {
  DEFAULT_ALT, FEMALE_ALT, dirtyLine, discardBtn, fig, myFigure, openDialog, preview, radio, saveBtn,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.3] [011:AC-16.4] [011:AC-16.7] [011:AC-16.8] [011:NFR-9] TC-044 Nữ starter set, basic choices, base switch, "Hủy thay đổi"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openDialog(page);
  const state = async (what: string, dirty: boolean) => {
    if (dirty) {
      await expect(saveBtn(page), `${what}: Lưu`).toBeEnabled();
      await expect(discardBtn(page), `${what}: Hủy thay đổi`).toBeEnabled();
      await expect(dirtyLine(page), `${what}: dirty line`).toBeVisible();
    } else {
      await expect(saveBtn(page), `${what}: Lưu`).toBeDisabled();
      await expect(discardBtn(page), `${what}: Hủy thay đổi`).toBeDisabled();
      await expect(dirtyLine(page), `${what}: dirty line`).toHaveCount(0);
    }
  };
  /** Picks a choice and measures how long the preview's data-figure takes to change. */
  const pick = async (name: string, expectPart: string) => {
    const t = await page.evaluate(async ({ name }) => {
      const host = document.querySelector('[role="dialog"] .fg-canvas') as HTMLElement;
      const before = host.dataset['figure'];
      const input = [...document.querySelectorAll<HTMLInputElement>('[role="dialog"] input[type="radio"]')].find(
        (i) => (i.getAttribute('aria-label') ?? i.parentElement?.textContent?.trim()) === name,
      )!;
      const t0 = performance.now();
      input.click();
      return new Promise<number>((res) => {
        const check = () => (host.dataset['figure'] !== before ? res(performance.now() - t0) : requestAnimationFrame(check));
        check();
      });
    }, { name });
    expect(await fig(preview(page))).toContain(expectPart);
    await expect(radio(page, name)).toBeChecked();
    return t;
  };
  // 1. "Nữ"
  await radio(page, 'Nữ').click();
  await expect(preview(page)).toHaveAttribute('data-figure', FEMALE_ALT);
  await expect(wardrobe(page).locator('.fg-modal__preview').getByRole('img')).toHaveAttribute('aria-label', FEMALE_ALT);
  for (const r of await wardrobe(page).getByRole('region', { name: 'Cơ bản' }).getByRole('radio').all()) await expect(r).toBeEnabled();
  await state('1', true);
  // 2. Tóc búi, Màu tóc: Nâu, Màu da: Bánh mật
  const times = [
    await pick('Tóc búi', 'Tóc búi màu Đen'),
    await pick('Màu tóc: Nâu', 'Tóc búi màu Nâu'),
    await pick('Màu da: Bánh mật', 'Màu da: Bánh mật'),
  ];
  console.log('[TC-044] pick → data-figure (ms)', times.map((t) => Math.round(t)));
  for (const t of times) expect(t, 'reflected ≤ 200 ms').toBeLessThanOrEqual(200);
  const two = 'Nhân vật: Nữ, Màu da: Bánh mật, Tóc búi màu Nâu, Nón: Không, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Không, Giày dép: Giày thể thao';
  expect(await fig(preview(page))).toBe(two);
  expect((await myFigure(page)).figure, '2: nothing saved').toBeNull();
  await evidence(page, 'TC-044', 2);
  // 3. "Nam": only the base changes, no removed-items line
  await radio(page, 'Nam').click();
  await expect(preview(page)).toHaveAttribute('data-figure', two.replace('Nhân vật: Nữ', 'Nhân vật: Nam'));
  await expect(wardrobe(page).getByText(/Đã bỏ trang bị/)).toHaveCount(0);
  await state('3', true);
  // 4. "Hủy thay đổi" → default figure
  await discardBtn(page).click();
  await expect(preview(page)).toHaveAttribute('data-figure', DEFAULT_ALT);
  await expect(radio(page, 'Nam')).not.toBeChecked();
  await expect(radio(page, 'Nữ')).not.toBeChecked();
  await state('4', false);
  // 5. "Nữ" then "Hủy thay đổi" again
  await radio(page, 'Nữ').click();
  await expect(preview(page)).toHaveAttribute('data-figure', FEMALE_ALT);
  await state('5a', true);
  await discardBtn(page).click();
  await expect(preview(page)).toHaveAttribute('data-figure', DEFAULT_ALT);
  await state('5', false);
  expect((await myFigure(page)).figure, '5: nothing saved').toBeNull();
  await evidence(page, 'TC-044', 5);
});
