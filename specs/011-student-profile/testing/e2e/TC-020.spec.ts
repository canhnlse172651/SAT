import { expect, test } from '@playwright/test';
import { S10, closeAll, cropper, ensureFixtures, evidence, hvPage, newGv, openSheet, pick, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-6.2] [011:AC-6.3] TC-020 file rules: exactly 10 MB opens the cropper; 10 MB + 1 B refused without upload; 150 px; 9000 × 100 px', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  await ensureFixtures(page);
  const uploads: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/me/profile/photos/')) uploads.push(r.url());
  });
  let sheet = await openSheet(page, 'avatar');
  // exactly-10mb.jpg → the cropper opens
  await pick(page, 'exactly-10mb.jpg');
  const dlg = cropper(page, 'avatar');
  await expect(dlg).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-020', 1);
  await dlg.getByRole('button', { name: 'Hủy', exact: true }).click();
  await expect(dlg).toHaveCount(0);
  sheet = page.getByRole('dialog', { name: 'Đổi ảnh đại diện' });
  // over-10mb.jpg → refused before any upload
  await pick(page, 'over-10mb.jpg');
  await expect(sheet.getByRole('alert')).toHaveText('Ảnh vượt quá 10 MB. Vui lòng chọn ảnh nhỏ hơn.');
  await expect(dlg).toHaveCount(0);
  await evidence(page, 'TC-020', 2);
  // small-150.png
  await pick(page, 'small-150.png');
  await expect(sheet.getByRole('alert')).toHaveText('Ảnh đại diện cần tối thiểu 200 × 200 px.');
  await evidence(page, 'TC-020', 3);
  expect(uploads, 'no upload request for any refused file').toEqual([]);
  // huge-9000x100.png
  await pick(page, 'huge-9000x100.png');
  const alert = sheet.getByRole('alert');
  await expect(alert).toBeVisible();
  console.log(`[TC-020] huge-9000x100.png → "${await alert.innerText()}"`);
  await evidence(page, 'TC-020', 4);
  await expect(alert).toHaveText('Ảnh quá lớn (tối đa 8.000 px mỗi chiều).');
  expect(uploads, 'no upload request at all').toEqual([]);
});
