// Closing the dialog: at once without changes; with unsaved changes every way out asks "Ở lại" / "Rời đi".
import { type Page, expect, test } from '@playwright/test';
import { HD, LEAVE_FIGURE, PHONE, S10, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import { body, closeBtn, describeFigure, dirtyLine, fig, openDialog, preview, radio, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const ask = (page: Page) => page.getByRole('alertdialog');

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}`;
  test(`[011:AC-17.6] [011:AC-16.11] TC-050 closing the dialog, with and without unsaved changes (${tag} px)`, async ({ browser }) => {
    test.setTimeout(240_000);
    const { page } = await newHv(browser, { viewport: vp });
    const X = body('male');
    await saveFigure(page, X);
    const tab = page.getByRole('link', { name: 'Lớp của tôi' });
    /** A screen point outside the dialog box (none when the dialog fills the window, below 1024 px). */
    const outside = async (p: Page): Promise<[number, number] | null> => {
      const b = (await wardrobe(p).boundingBox())!;
      if (b.x > 8) return [4, Math.round(vp.height / 2)];
      if (b.y > 8) return [Math.round(vp.width / 2), 4];
      return null;
    };
    /** The tab "Lớp của tôi" where the user sees it (null when the dialog covers it). */
    const tabPoint = async (p: Page): Promise<[number, number] | null> => {
      const t = await tab.boundingBox();
      const b = (await wardrobe(p).boundingBox())!;
      if (!t) return null;
      const [x, y] = [t.x + t.width / 2, t.y + t.height / 2];
      return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height ? null : [x, y];
    };
    const ways: Record<string, (p: Page) => Promise<boolean>> = {
      'Đóng': async (p) => (await closeBtn(p).click(), true),
      Esc: async (p) => (await p.keyboard.press('Escape'), true),
      'chạm ra ngoài hộp': async (p) => {
        const pt = await outside(p);
        if (!pt) return false;
        await p.mouse.click(pt[0], pt[1]);
        return true;
      },
      Back: async (p) => (await p.goBack(), true),
    };
    const skipped: string[] = [];
    // 1. no change: each way closes at once, ?hop=nhan-vat leaves the address
    await page.goto(S10);
    for (const [name, close] of Object.entries(ways)) {
      await openDialog(page, false);
      await expect(page).toHaveURL(/\?hop=nhan-vat$/);
      if (!(await close(page))) {
        skipped.push(`1 ${name}`);
        await closeBtn(page).click();
        continue;
      }
      await expect(wardrobe(page), `1 ${name}: closed`).toHaveCount(0);
      await expect(ask(page), `1 ${name}: no question`).toHaveCount(0);
      await expect(page, `1 ${name}`).toHaveURL(/\/hv\/ho-so$/);
    }
    // 2 – 3. an unsaved change: each way asks; "Ở lại" keeps the dialog and the change
    await openDialog(page, false);
    await radio(page, 'Màu tóc: Nâu').click();
    const changed = await fig(preview(page));
    const asking: Record<string, (p: Page) => Promise<boolean>> = {
      ...ways,
      'tab "Lớp của tôi"': async (p) => {
        const pt = await tabPoint(p);
        if (!pt) return false;
        await p.mouse.click(pt[0], pt[1]);
        return true;
      },
    };
    for (const [name, leave] of Object.entries(asking)) {
      if (!(await leave(page))) {
        skipped.push(`2 ${name}`);
        continue;
      }
      await expect(ask(page).getByText(LEAVE_FIGURE, { exact: true }), `2 ${name}: the question`).toBeVisible();
      await expect(ask(page).getByRole('button', { name: 'Ở lại' }), `2 ${name}: "Ở lại" has focus`).toBeFocused();
      await expect(ask(page).getByRole('button', { name: 'Rời đi' })).toBeVisible();
      await evidence(page, 'TC-050', `${tag}-ask-${Object.keys(asking).indexOf(name) + 1}`);
      await ask(page).getByRole('button', { name: 'Ở lại' }).click();
      await expect(wardrobe(page), `3 ${name}: still open`).toBeVisible();
      await expect(preview(page), `3 ${name}: change kept`).toHaveAttribute('data-figure', changed!);
      await expect(dirtyLine(page)).toBeVisible();
      await expect(page, `3 ${name}`).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat$/);
    }
    console.log(`[TC-050] ${tag}: not possible on this width (the dialog fills the window):`, skipped);
    if (vp.width >= 1024) expect(skipped, 'every way can be tried from 1024 px').toEqual([]);
    // 4. "Rời đi": changes dropped, dialog closed; reopening shows the saved figure
    await closeBtn(page).click();
    await ask(page).getByRole('button', { name: 'Rời đi' }).click();
    await expect(wardrobe(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/hv\/ho-so$/);
    await openDialog(page, false);
    await expect(preview(page)).toHaveAttribute('data-figure', describeFigure(X));
    await expect(dirtyLine(page)).toHaveCount(0);
    await evidence(page, 'TC-050', `${tag}-4`);
  });
}
