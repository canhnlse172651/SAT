import { expect, test } from '@playwright/test';
import { buyApi, buyUi, closeOpened, dmy, evidence, newHv, openLucky, state, waitLoaded, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-9.1] TC-042 "Vé của tôi": the draw line, the numbers, "{b}/10 số · {b × 100} xu"; another tab\'s purchase after a reload', async ({ browser }) => {
  test.setTimeout(90_000);
  const a = await newHv(browser);
  await wallet(a.page, 1000);
  await openLucky(a.page);
  const day = (await state(a.page)).open.day as string;
  await buyUi(a.page, [3, 1, 2]);
  const mine = a.page.locator('.lucky-mine');
  await expect(mine.getByText(`Lần quay số 20:00 · ${dmy(day)}`, { exact: true })).toBeVisible();
  expect(await mine.locator('.lucky-list [lang="zh-Hans"]').allInnerTexts()).toEqual(['一', '二', '三']);
  await expect(mine.getByText('3/10 số · 300 xu', { exact: true })).toBeVisible();
  // 2. one more from another tab
  const b = await a.ctx.newPage();
  expect((await buyApi(b, [4])).status).toBe(201);
  // 3. reload
  await a.page.reload();
  await waitLoaded(a.page);
  expect(await mine.locator('.lucky-list [lang="zh-Hans"]').allInnerTexts()).toEqual(['一', '二', '三', '四']);
  await expect(mine.getByText('4/10 số · 400 xu', { exact: true })).toBeVisible();
  await evidence(a.page, 'TC-042');
});
