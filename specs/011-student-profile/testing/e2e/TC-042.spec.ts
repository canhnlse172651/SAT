// S10 "Nhân vật của tôi" area: display only, idle loop, the alternative text of the figure shown (default / saved X).
import { expect, test } from '@playwright/test';
import { HD, PHONE, S10, closeExtra, closeOpened, evidence, newHv } from './helpers';
import { DEFAULT_ALT, SEEN_BY, area, areaImg, body, describeFigure, drawn, fig, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}`;
  test(`[011:AC-16.1] [011:AC-16.16] [011:NFR-10] TC-042 S10 area shows the figure with an idle loop, display only (${tag} px)`, async ({ browser }) => {
    test.setTimeout(180_000);
    const { page } = await newHv(browser, { viewport: vp });
    const X = body('female', { hair: 'bun', hairColor: 'brown', skin: 'tan' });
    const seen: string[] = [];
    for (const run of ['lần một', 'lần hai'] as const) {
      if (run === 'lần hai') await saveFigure(page, X);
      // 1. S10, the area
      await page.goto(S10);
      const section = page.getByRole('region', { name: 'Nhân vật của tôi' });
      await expect(section).toBeVisible();
      await drawn(area(page));
      // 2. no choices, palettes, turn buttons or save in the area; a horizontal drag does not turn the figure
      await expect(section.getByRole('radio')).toHaveCount(0);
      await expect(section.getByRole('group')).toHaveCount(0);
      await expect(section.getByRole('button', { name: /Xoay|Lưu/ })).toHaveCount(0);
      await expect(section.getByRole('button')).toHaveText(['Nhân vật của tôi']);
      await expect(section.getByText(SEEN_BY, { exact: true })).toBeVisible();
      await expect(area(page)).toHaveAttribute('data-animate', 'true');
      const r0 = await area(page).getAttribute('data-rotation');
      const box = (await areaImg(page).boundingBox())!;
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 12 });
      await page.mouse.up();
      await page.waitForTimeout(600);
      expect(await area(page).getAttribute('data-rotation'), `${run}: a drag does not turn the figure`).toBe(r0);
      // 3. alternative text and data-figure = the figure shown
      const alt = await areaImg(page).getAttribute('aria-label');
      expect(await fig(area(page)), `${run}: data-figure = alt`).toBe(alt);
      if (run === 'lần hai') expect(alt, 'lần hai: the saved X').toBe(describeFigure(X));
      else expect(alt, 'lần một: the default figure').toBe(DEFAULT_ALT);
      seen.push(alt!);
      await evidence(page, 'TC-042', `${tag}-${run === 'lần một' ? 1 : 2}`);
    }
    // Literal wording of the test case for the default figure (V26-33 / AC-16.23, AC-19.3: no garment colours).
    expect(seen[0], 'TC-042 expected text of the default figure').toBe(
      'Nhân vật: Mặc định, Màu da: Sáng, Tóc bob màu Đen, Nón: Không, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Không, Giày dép: Giày thể thao',
    );
    // items are drawn in their original colour: neither text names a colour of Áo / Quần / Váy
    for (const t of seen) expect(t, 'no garment colour in the text').not.toMatch(/(Áo|Quần|Váy)[^,]* màu /);
  });
}
