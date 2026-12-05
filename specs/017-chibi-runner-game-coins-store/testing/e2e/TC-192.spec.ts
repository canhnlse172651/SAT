import { expect, test } from '@playwright/test';
import { closeOpened, contrastFails, evidence, newHv, openLobby, play, simplePlay, voc30Words, wallet } from './helpers';

test.afterAll(closeOpened);

const active = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    const cs = e ? getComputedStyle(e) : null;
    return { tag: e?.tagName ?? '', name: (e?.getAttribute('aria-label') ?? e?.textContent ?? '').trim(), opener: e?.getAttribute('data-store-opener') ?? null, ring: !!cs && ((cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none') };
  });

test('[017:NFR-14] TC-192 tiêu điểm: vào S24 ở tiêu đề "Cửa hàng", "Quay lại" trả tiêu điểm về nút đã mở (10/10)', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const log: string[] = [];
  let ok = 0;
  for (let k = 0; k < 10; k++) {
    await page.goto('/hv/xep-hang');
    await page.getByRole('link', { name: 'Cửa hàng' }).waitFor();
    let a = await active(page);
    for (let t = 0; t < 30 && a.name !== 'Cửa hàng'; t++) {
      await page.keyboard.press('Tab');
      a = await active(page);
    }
    if (k === 0 && !a.ring) log.push('giỏ hàng: không thấy viền tiêu điểm');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
    await page.waitForTimeout(300);
    const inS24 = await active(page);
    let b = inS24;
    for (let t = 0; t < 30 && b.name !== 'Quay lại'; t++) {
      await page.keyboard.press('Tab');
      b = await active(page);
    }
    if (k === 0 && !b.ring) log.push('Quay lại: không thấy viền tiêu điểm');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/hv\/xep-hang$/);
    await page.waitForTimeout(400);
    const back = await active(page);
    if (inS24.tag === 'H1' && inS24.name === 'Cửa hàng' && back.name === 'Cửa hàng') ok++;
    else log.push(`lần ${k + 1}: vào ${JSON.stringify(inS24)}, về ${JSON.stringify(back)}`);
  }
  // nút "Cửa hàng" của bảng "Kết thúc lượt"
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simplePlay(page, voc30Words(), 3);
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
