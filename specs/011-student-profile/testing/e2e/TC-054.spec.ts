// Without WebGL: the area and the dialog preview list the choices in words; choosing, wearing, saving, discarding, resetting work.
import { type Page, expect, test } from '@playwright/test';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import {
  NO_3D, RESET_DONE, SAVED, closeBtn, discardBtn, myFigure, openBtn, radio, resetBtn, saveBtn, tile,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** The words listed instead of the 3D figure: { "Nhân vật gốc": "Nam", … }. */
async function listed(scope: ReturnType<Page['locator']>) {
  const box = scope.locator('.fg-no3d');
  await expect(box.getByText(NO_3D, { exact: true })).toBeVisible();
  const rows = await box.locator('dl > div').evaluateAll((els) =>
    els.map((e) => [e.querySelector('dt')?.textContent?.trim() ?? '', e.querySelector('dd')?.textContent?.trim() ?? '']),
  );
  return Object.fromEntries(rows) as Record<string, string>;
}

/** AC-19.3: the item lines name the item only — no colour of Áo / Quần / Váy / Bộ trang phục. */
const COLOURS = /(?<!\p{L})(màu|Xanh|Đỏ|Hồng|Đen|Trắng|Vàng|Tím|Cam|Nâu|Xám|Be)(?!\p{L})/iu;
function noGarmentColour(d: Record<string, string>, tag: string) {
  for (const k of ['Áo', 'Quần / Váy', 'Bộ trang phục']) if (d[k] !== undefined) expect(d[k], `${tag}: ${k} without a colour`).not.toMatch(COLOURS);
}

test('[011:AC-17.9] TC-054 no WebGL: the choices in words on S10 and in the dialog (no garment colours); every action still works', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  // precondition: hat:crown (+ outfit:aoDai, to see the "Bộ trang phục" line)
  await own(page, ['hat:crown', 'outfit:aoDai']);
  const areaBox = page.getByRole('region', { name: 'Nhân vật của tôi' });
  const dlgBox = () => wardrobe(page).locator('.fg-modal__preview');
  // 1. S10
  await page.goto(S10);
  const a1 = await listed(areaBox);
  console.log('[TC-054] S10', JSON.stringify(a1));
  expect(a1['Nhân vật gốc']).toBe('Mặc định');
  expect(a1['Màu da']).toBe('Sáng');
  expect(a1['Tóc']).toBe('Tóc bob · Đen');
  for (const k of ['Nón', 'Áo', 'Quần / Váy', 'Phụ kiện', 'Giày dép']) expect(a1[k], k).toBeTruthy();
  noGarmentColour(a1, '1');
  await evidence(page, 'TC-054', 1);
  // 2. the dialog
  await openBtn(page).click();
  await expect(wardrobe(page)).toBeVisible();
  const d1 = await listed(dlgBox());
  expect(d1).toEqual(a1);
  // 3. "Nữ", change the hair, wear "Vương miện" (a Nữ item since V26-33), "Lưu"
  await radio(page, 'Nữ').click();
  await radio(page, 'Tóc ngắn rẽ ngôi').click();
  await radio(page, 'Màu tóc: Nâu').click();
  let d = await listed(dlgBox());
  expect(d['Nhân vật gốc']).toBe('Nữ');
  expect(d['Tóc']).toBe('Tóc ngắn rẽ ngôi · Nâu');
  await tile(page, 'Vương miện').click();
  d = await listed(dlgBox());
  console.log('[TC-054] dialog after Nữ + Vương miện', JSON.stringify(d));
  expect(d['Nón']).toBe('Vương miện');
  noGarmentColour(d, '3');
  await evidence(page, 'TC-054', '3-nu');
  await tile(page, 'Áo dài Việt Nam').click();
  d = await listed(dlgBox());
  expect(d['Bộ trang phục'], '"Bộ trang phục" replaces Áo and Quần / Váy').toMatch(/^Áo dài Việt Nam/);
  expect(d['Áo']).toBeUndefined();
  expect(d['Quần / Váy']).toBeUndefined();
  noGarmentColour(d, 'Bộ trang phục');
  // take it off again (bỏ trang bị)
  await tile(page, 'Áo dài Việt Nam').click();
  d = await listed(dlgBox());
  expect(d['Bộ trang phục']).toBeUndefined();
  expect(d['Áo']).toMatch(/^Áo phông/);
  await saveBtn(page).click();
  await expect(page.getByText(SAVED, { exact: true })).toBeVisible();
  const saved = await myFigure(page);
  expect(saved.figure).toMatchObject({ base: 'female', hair: 'side', hairColor: 'brown', hat: 'crown' });
  expect((await listed(areaBox))['Nón'], 'S10 area follows the save').toBe('Vương miện');
  await evidence(page, 'TC-054', 3);
  // 4. another change, "Hủy thay đổi"
  await radio(page, 'Màu tóc: Đỏ').click();
  expect((await listed(dlgBox()))['Tóc']).toBe('Tóc ngắn rẽ ngôi · Đỏ');
  await discardBtn(page).click();
  expect((await listed(dlgBox()))['Tóc']).toBe('Tóc ngắn rẽ ngôi · Nâu');
  expect(await myFigure(page)).toEqual(saved);
  // 5. "Đặt lại mặc định"
  await resetBtn(page).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Đặt lại', exact: true }).click();
  await expect(page.getByText(RESET_DONE, { exact: true })).toBeVisible();
  expect((await listed(dlgBox()))['Nhân vật gốc']).toBe('Mặc định');
  expect((await myFigure(page)).figure).toBeNull();
  await closeBtn(page).click();
  expect((await listed(areaBox))['Nhân vật gốc']).toBe('Mặc định');
  await evidence(page, 'TC-054', 5);
});
