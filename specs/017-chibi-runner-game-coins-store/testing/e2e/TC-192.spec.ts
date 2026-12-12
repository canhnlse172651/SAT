import { expect, test } from '@playwright/test';
import { closeOpened, contrastFails, evidence, MAP, newHv, openMap, shortRun, wallet } from './helpers';

test.afterAll(closeOpened);

const active = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    const ringOf = (el: Element | null | undefined) => {
      const cs = el ? getComputedStyle(el) : null;
      return !!cs && ((cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none');
    };
    // S26's floating name draws its focus ring on its visible pill (village.css `.village-label:focus-visible .village-label__pill`)
    return { tag: e?.tagName ?? '', name: (e?.getAttribute('aria-label') ?? e?.textContent ?? '').trim(), opener: e?.getAttribute('data-store-opener') ?? null, ring: ringOf(e) || ringOf(e?.querySelector('.village-label__pill')) };
  });

test('[017:NFR-14] TC-192 tiêu điểm: vào S24 ở tiêu đề "Cửa hàng", "Quay lại" trả tiêu điểm về nút đã mở (mục "Cửa hàng" của S26, bảng "Kết thúc lượt"; 10/10)', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const log: string[] = [];
  let ok = 0;
  // V26-105: không còn nút giỏ hàng — lối vào bằng bàn phím là mục "Cửa hàng" của danh sách "Công trình trên bản đồ" ở S26
  await openMap(page);
  for (let k = 0; k < 10; k++) {
    let a = await active(page);
    for (let t = 0; t < 150 && a.opener !== 'village'; t++) {
      await page.keyboard.press('Tab');
      a = await active(page);
    }
    if (a.opener !== 'village') {
      log.push(`lần ${k + 1}: Tab không tới mục "Cửa hàng" (${JSON.stringify(a)})`);
      break;
    }
    if (k === 0 && !a.ring) log.push('mục "Cửa hàng" của danh sách: không thấy viền tiêu điểm');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(300);
    const inS24 = await active(page);
    let b = inS24;
    for (let t = 0; t < 30 && b.name !== 'Quay lại'; t++) {
      await page.keyboard.press('Tab');
      b = await active(page);
    }
    if (k === 0 && !b.ring) log.push('Quay lại: không thấy viền tiêu điểm');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(MAP + '$'));
    await page.waitForTimeout(600);
    const back = await active(page);
    if (inS24.tag === 'H1' && inS24.name === 'Cửa hàng' && back.opener === 'village') ok++;
    else log.push(`lần ${k + 1}: vào ${JSON.stringify(inS24)}, về ${JSON.stringify(back)}`);
    if (k === 0) await evidence(page, 'TC-192', 'village');
  }
  // nút "Cửa hàng" của bảng "Kết thúc lượt"
  // V26-96: lượt 3D ngắn, "Tạm dừng" > "Kết thúc lượt"
  await shortRun(page);
  await page.clock.resume();
  const btn = page.getByRole('dialog', { name: 'Kết thúc lượt' }).getByRole('button', { name: 'Cửa hàng' });
  await btn.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  await page.waitForTimeout(300);
  const r1 = await active(page);
  const canvasHidden = await page.locator('[data-booth] canvas').first().evaluate((c) => c.closest('[aria-hidden="true"]') !== null);
  const contrast = await contrastFails(page, 'body');
  await page.getByRole('button', { name: 'Quay lại' }).or(page.getByRole('link', { name: 'Quay lại' })).first().focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(600);
  const r2 = await active(page);
  await evidence(page, 'TC-192');
  console.log(JSON.stringify({ ok, log, result: { r1, r2 }, canvasHidden, contrast }));
  expect(ok).toBe(10);
  expect(log).toEqual([]);
  expect(r1.tag + r1.name).toBe('H1Cửa hàng');
  expect(r2.opener).toBe('result');
  expect(canvasHidden).toBe(true);
  expect(contrast.fails).toEqual([]);
});
