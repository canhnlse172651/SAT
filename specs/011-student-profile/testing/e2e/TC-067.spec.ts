// A Nam figure saved before V26-33 wearing "Vương miện" (now a Nữ item) is shown and compared without it: no unsaved change.
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import {
  body, closeBtn, describeFigure, dirtyLine, discardBtn, encodeFigure, openDialog, preview, saveBtn,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.7] [011:AC-19.4] TC-067 a pre-V26-33 Nam figure with "Vương miện": shown without it, no unsaved change', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page, id } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:crown']);
  const old = body('male', { hat: 'crown' });
  await api(page, 'POST', '/api/dev/profile/figure', { userId: id, code: encodeFigure(old as never) }, 204);
  // 1. the dialog
  await openDialog(page);
  await expect(preview(page)).toHaveAttribute('data-figure', describeFigure({ ...old, hat: 'none' } as never));
  await expect(preview(page)).toHaveAttribute('data-figure', /Nón: Không/);
  await expect(dirtyLine(page)).toHaveCount(0);
  await expect(saveBtn(page)).toBeDisabled();
  await expect(discardBtn(page)).toBeDisabled();
  await evidence(page, 'TC-067', 1);
  // 2. "Đóng"
  await closeBtn(page).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(wardrobe(page)).toHaveCount(0);
});
