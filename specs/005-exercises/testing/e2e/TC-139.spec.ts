import { type Page, expect, test } from '@playwright/test';
import { S05, S06, classWithSets, evidence, gvPage, hvPage, loaded, pictureMatchSet } from './helpers';

/** Pair numbers shown on the Cột B items, in display order ('' = not linked). */
const pairNumbers = async (page: Page) =>
  page
    .getByRole('group', { name: 'Cột B' })
    .locator('button.qv-item')
    .evaluateAll((bs) => bs.map((b) => b.querySelector('.qv-item__no')?.textContent ?? ''));

test('[005:AC-8.9] TC-139 HV: Cột B images in the item, own "Phóng to", no accidental pairing (390 px)', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const content = await pictureMatchSet(gv);
  const d = await classWithSets(gv, [{ title: 'Bộ nối hình', content }]);
  const setId = d.sets[0]!;
  const { page } = await hvPage(browser, d.students[0]!);

  // 1. "Bắt đầu làm".
  await page.goto(S05(d.cls, setId));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  const colB = page.getByRole('group', { name: 'Cột B' });
  const items = colB.locator('button.qv-item');
  await expect(items).toHaveCount(5);
  // Every Cột B item shows its image inside the item, at most 96 px high, with its own "Phóng to".
  const imgs = colB.locator('button.qv-item img');
  await expect(imgs).toHaveCount(5);
  // The images must really load (naturalWidth > 0) and show, at most 96 px high.
  expect.soft(await loaded(imgs), 'Cột B images load for the HV').toEqual([300, 300, 300, 300, 300]);
  for (const h of await imgs.evaluateAll((xs) => xs.map((x) => x.getBoundingClientRect().height))) {
    expect.soft(h, 'image height').toBeGreaterThan(0);
    expect(h).toBeLessThanOrEqual(96);
  }
  await expect(colB.getByRole('button', { name: /^Phóng to / })).toHaveCount(5);
  // The item with text: "电视剧" right under its image.
  const withText = colB.locator('button.qv-item', { hasText: '电视剧' });
  const [imgBox, textBox] = await Promise.all([withText.locator('img').boundingBox(), withText.getByText('电视剧').boundingBox()]);
  expect.soft(textBox!.y, 'text under the image').toBeGreaterThanOrEqual(imgBox!.y + imgBox!.height - 1);
  expect.soft(imgBox!.height, 'image of the item with text shows').toBeGreaterThan(0);
  await evidence(page, 'TC-139', 1);

  // 2. "Phóng to" on the first Cột B item, close: nothing linked.
  await colB.getByRole('button', { name: /^Phóng to / }).first().click();
  await expect(page.getByRole('dialog').getByRole('img')).toBeVisible();
  expect.soft(await loaded(page.getByRole('dialog').getByRole('img')), 'zoomed image loads').toEqual([300]);
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await pairNumbers(page)).toEqual(['', '', '', '', '']);

  // 3. Link 4 pairs by tapping A then B.
  const colA = page.getByRole('group', { name: 'Cột A' });
  for (let k = 0; k < 4; k++) {
    await colA.locator('button.qv-item').nth(k).click();
    await items.nth(k).click();
  }
  const linked = await pairNumbers(page);
  expect(linked.slice(0, 4).every((n) => n !== '')).toBe(true);
  expect(linked[4]).toBe('');
  // 4. "Phóng to" on a linked Cột B item, close: no pair added or removed.
  await colB.locator('.qv-item-wrap').nth(1).getByRole('button', { name: /^Phóng to / }).click();
  await expect(page.getByRole('dialog').getByRole('img')).toBeVisible();
  await evidence(page, 'TC-139', 2);
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).click();
  expect(await pairNumbers(page)).toEqual(linked);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(page.getByRole('button', { name: 'Câu 1 · đã hoàn thành' })).toBeVisible();

  // 5. Submit, S06: images in the Cột B items of "Bạn trả lời" and "Đáp án đúng"; "Phóng to" opens the image.
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(page).toHaveURL(new RegExp(`${S06(d.cls, setId)}$`));
  const answer = page.getByRole('list', { name: 'Câu trả lời câu 1' });
  const key = page.getByRole('list', { name: 'Đáp án đúng câu 1' });
  await expect(answer.locator('img')).toHaveCount(4);
  await expect(key.locator('img')).toHaveCount(4);
  expect.soft(await loaded(key.locator('img')), 'S06 images load').toEqual([300, 300, 300, 300]);
  await expect(key.getByText('电视剧')).toBeVisible();
  for (const h of await key.locator('img').evaluateAll((xs) => xs.map((x) => x.getBoundingClientRect().height)))
    expect(h).toBeLessThanOrEqual(96);
  await key.getByRole('button', { name: /^Phóng to / }).first().click();
  await expect(page.getByRole('dialog').getByRole('img')).toBeVisible();
  expect.soft(await loaded(page.getByRole('dialog').getByRole('img')), 'S06 zoomed image loads').toEqual([300]);
  await evidence(page, 'TC-139', 3);
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
