import { expect, test } from '@playwright/test';
import { S10, closeAll, cropper, ensureFixtures, evidence, hvPage, newGv, openSheet, pick, redShare, student, zoomSlider } from './part-a';

test.afterEach(closeAll);

test('[011:AC-5.2] [011:NFR-6] TC-016 cropper by keyboard: arrows move, "+" / "−" zoom within 1–3×, "Đặt lại" back to the centre at 1×', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  await ensureFixtures(page);
  // 1. open the cropper with avatar-4mb.jpg (upright: blue left half, red right half)
  await openSheet(page, 'avatar');
  await pick(page, 'avatar-4mb.jpg');
  const dlg = cropper(page, 'avatar');
  await expect(dlg).toBeVisible({ timeout: 15_000 });
  const frame = dlg.getByRole('group', { name: /^Vùng cắt ảnh\./ });
  const z = () => zoomSlider(page).inputValue().then(Number);
  const centre = await redShare(page);
  expect(await z()).toBe(1);

  // 2. Tab to the image area; → ×5, "+" ×3, "−" ×1
  for (let k = 0; k < 10 && !(await frame.evaluate((e) => e === document.activeElement)); k++) await page.keyboard.press('Tab');
  await expect(frame).toBeFocused();
  for (let k = 0; k < 5; k++) await page.keyboard.press('ArrowRight');
  const afterArrowsAt1 = await redShare(page);
  console.log(`[TC-016] red share centre ${centre.toFixed(3)}, after 5 × → at 1× ${afterArrowsAt1.toFixed(3)} (a square photo fills the 1:1 frame at 1×)`);
  for (let k = 0; k < 3; k++) await page.keyboard.press('+');
  expect(await z()).toBeCloseTo(1.3, 5);
  await page.keyboard.press('-');
  expect(await z()).toBeCloseTo(1.2, 5);
  const zoomed = await redShare(page);
  // at 1.2× the area can move: → moves the view (more of the right, red side)
  for (let k = 0; k < 5; k++) await page.keyboard.press('ArrowRight');
  const moved = await redShare(page);
  console.log(`[TC-016] at 1.2×: red share ${zoomed.toFixed(3)} → after 5 × → ${moved.toFixed(3)}`);
  expect(moved, 'the area moves with the arrow keys').toBeGreaterThan(zoomed + 0.02);
  for (let k = 0; k < 5; k++) await page.keyboard.press('ArrowLeft');
  expect(await redShare(page), '← moves it the other way (less of the red side)').toBeLessThan(moved - 0.02);
  // never beyond 1–3×
  for (let k = 0; k < 30; k++) await page.keyboard.press('+');
  expect(await z()).toBe(3);
  await expect(dlg.getByText('3.0×')).toBeVisible();
  for (let k = 0; k < 40; k++) await page.keyboard.press('-');
  expect(await z()).toBe(1);
  await page.keyboard.press('+');
  await page.keyboard.press('+');
  for (let k = 0; k < 6; k++) await page.keyboard.press('ArrowRight');
  await evidence(page, 'TC-016', 1);

  // 3. "Đặt lại": centred, 1×
  await dlg.getByRole('button', { name: 'Đặt lại' }).click();
  expect(await z()).toBe(1);
  expect(Math.abs((await redShare(page)) - centre), 'back to the centre').toBeLessThan(0.005);
  await evidence(page, 'TC-016', 2);
});
