// Keyboard only: open, base by arrows / Space, hair colour by arrows, wear a tile with Enter / Space, save, close; names readable.
import { type Page, expect, test } from '@playwright/test';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import { SAVED, area, areaImg, drawn, openBtn, preview, previewImg, radio, tile } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

async function tabTo(page: Page, isTarget: () => Promise<boolean>, max = 80) {
  for (let i = 0; i < max; i++) {
    if (await isTarget()) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('Tab never reached the target');
}
const active = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return { tag: a?.tagName, type: a?.getAttribute('type'), name: a?.getAttribute('aria-label') ?? a?.textContent?.trim() ?? '', value: (a as HTMLInputElement | null)?.value };
  });

test('[011:NFR-10] [011:AC-16.4] [011:AC-16.13] [011:AC-17.1] TC-077 the whole dialog by keyboard; readable names', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:cap']);
  await page.goto(S10);
  await drawn(area(page));
  // 1. Tab to "Nhân vật của tôi", Enter
  await tabTo(page, () => openBtn(page).evaluate((e) => e === document.activeElement));
  await page.keyboard.press('Enter');
  await expect(wardrobe(page)).toBeVisible();
  await drawn(preview(page));
  // 2. "Nữ" with arrows / Space in "Nhân vật gốc"
  await tabTo(page, async () => (await active(page)).type === 'radio' && ['male', 'female'].includes((await active(page)).value ?? ''));
  await page.keyboard.press('Space');
  if ((await active(page)).value !== 'female') await page.keyboard.press('ArrowRight');
  await expect(radio(page, 'Nữ')).toBeChecked();
  await expect(preview(page)).toHaveAttribute('data-figure', /^Nhân vật: Nữ/);
  // hair colour by arrows
  await tabTo(page, async () => ((await active(page)).name ?? '').startsWith('Màu tóc:'));
  const startColour = (await active(page)).name;
  await page.keyboard.press('ArrowRight');
  const nextColour = (await active(page)).name;
  expect(nextColour).not.toBe(startColour);
  await expect(radio(page, nextColour!)).toBeChecked();
  await expect(preview(page)).toHaveAttribute('data-figure', new RegExp(`màu ${nextColour!.replace('Màu tóc: ', '')}`));
  // 3. Tab to "Mũ lưỡi trai", Enter, then Space toggles
  await tabTo(page, async () => ((await active(page)).name ?? '').startsWith('Mũ lưỡi trai'));
  await page.keyboard.press('Enter');
  await expect(tile(page, 'Mũ lưỡi trai')).toHaveAccessibleName('Mũ lưỡi trai, Đang mặc');
  await page.keyboard.press('Space');
  await expect(tile(page, 'Mũ lưỡi trai')).toHaveAccessibleName('Mũ lưỡi trai');
  await page.keyboard.press('Space');
  await expect(tile(page, 'Mũ lưỡi trai')).toHaveAccessibleName('Mũ lưỡi trai, Đang mặc');
  // 6. the accessibility tree: every choice, colour, tile, button named
  const tree = await wardrobe(page).ariaSnapshot();
  for (const n of ['radio "Nam"', 'radio "Nữ"', 'radio "Màu da: Bánh mật"', 'radio "Tóc búi"', 'radio "Màu tóc: Trắng"', 'button "Mũ lưỡi trai, Đang mặc"', 'button "Xoay trái"', 'button "Lưu"', 'button "Đóng"'])
    expect(tree, n).toContain(n);
  const unnamed = await wardrobe(page).evaluate((d) =>
    [...d.querySelectorAll<HTMLElement>('button, input')].filter((e) => {
      const lbl = e.getAttribute('aria-label') || e.textContent?.trim() || (e as HTMLInputElement).labels?.[0]?.textContent?.trim();
      return !lbl;
    }).length,
  );
  expect(unnamed, 'every control has a name').toBe(0);
  // 4. Tab to "Lưu", Enter
  await tabTo(page, async () => (await active(page)).name === 'Lưu');
  await page.keyboard.press('Enter');
  await expect(page.getByText(SAVED, { exact: true })).toBeVisible();
  // alt text of the preview and of S10
  const alt = (await previewImg(page).getAttribute('aria-label'))!;
  expect(alt).toMatch(/^Nhân vật: Nữ, Màu da: Sáng, .*Nón: Mũ lưỡi trai, /);
  await expect(areaImg(page)).toHaveAttribute('aria-label', alt);
  await evidence(page, 'TC-077', 4);
  // 5. Tab to "Đóng", Enter → focus back on "Nhân vật của tôi"
  await tabTo(page, async () => (await active(page)).name === 'Đóng');
  await page.keyboard.press('Enter');
  await expect(wardrobe(page)).toHaveCount(0);
  await expect(openBtn(page)).toBeFocused();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
});
