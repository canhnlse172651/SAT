import { type Locator, type Page, expect, test } from '@playwright/test';
import { S28, buyApi, buyButton, cell, closeOpened, drawNow, evidence, newHv, preset, waitLoaded, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

const active = (page: Page) => page.evaluate(() => {
  const e = document.activeElement as HTMLElement | null;
  return { tag: e?.tagName ?? '', text: (e?.textContent ?? '').trim().slice(0, 60), inDialog: !!e?.closest('[role="dialog"],[role="alertdialog"]') };
});

async function checkBox(page: Page, box: Locator, title: string, opener: string | 'h1') {
  await expect(box).toBeVisible();
  await expect.poll(async () => (await active(page)).text).toBe(title);
  expect((await active(page)).tag).toBe('H2');
  for (let k = 0; k < 8; k++) {
    await page.keyboard.press('Tab');
    expect((await active(page)).inDialog, `Tab ${k + 1} stays in "${title}"`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(box).toHaveCount(0);
  if (opener === 'h1') await expect.poll(async () => active(page)).toMatchObject({ tag: 'H1', text: 'Cửa hàng số may mắn' });
  else await expect.poll(async () => (await active(page)).text).toBe(opener);
}

test('[021:AC-16.3] TC-073 every box: focus on its title, trapped, Esc closes it, focus back to its opener (or the h1 for boxes that open by themselves)', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await wallet(page, 1000);
  expect((await buyApi(page, [4, 40])).status).toBe(201);
  await preset(page, winnersWith([4], [40]));
  await drawNow(page);
  await page.goto(S28);
  await waitLoaded(page);
  // "Cách chơi" by itself, then the result box by itself
  await checkBox(page, page.getByRole('dialog', { name: 'Cách chơi' }), 'Cách chơi', 'h1');
  const result = page.getByRole('dialog', { name: /^Kết quả quay số 20:00/ });
  await expect(result).toBeVisible({ timeout: 5000 });
  await evidence(page, 'TC-073', 'result');
  const rt = (await result.getByRole('heading').first().textContent())!.trim();
  await checkBox(page, result, rt, 'h1');
  // "Xác nhận mua số" from "Mua"
  await cell(page, 1).click();
  await buyButton(page).click();
  await checkBox(page, page.getByRole('dialog', { name: 'Xác nhận mua số' }), 'Xác nhận mua số', 'Mua');
  await expect(cell(page, 1)).toHaveAttribute('aria-selected', 'true'); // Esc = "Hủy"
  // "Lịch sử quay số", "Cách chơi" from their buttons
  await page.getByRole('button', { name: 'Lịch sử quay số' }).click();
  await checkBox(page, page.getByRole('dialog', { name: 'Lịch sử quay số' }), 'Lịch sử quay số', 'Lịch sử quay số');
  await page.getByRole('button', { name: 'Cách chơi' }).click();
  await checkBox(page, page.getByRole('dialog', { name: 'Cách chơi' }), 'Cách chơi', 'Cách chơi');
});
