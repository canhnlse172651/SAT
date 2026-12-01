import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-12.6] TC-084 a prayer sent while T29 is open: the table stays as it is until the GV reloads, then the new one is first', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await newWorkspace(browser);
  const hv = await hvOf(browser, g.page, 'Học viên Một');
  expect((await prayApi(hv.page, 'Lời cũ thứ nhất')).status).toBe(201);
  expect((await prayApi(hv.page, 'Lời cũ thứ hai')).status).toBe(201);
  // GV đang mở T29
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 2 lời cầu nguyện', { exact: true })).toBeVisible();
  const before = await prayerRows(g.page);
  // 1. HV gửi một lời mới
  expect((await prayApi(hv.page, 'Lời mới vừa gửi')).status).toBe(201);
  // 2. GV xem (không tải lại)
  await g.page.waitForTimeout(5000);
  expect(await prayerRows(g.page)).toEqual(before);
  await expect(g.page.getByText('Tổng: 2 lời cầu nguyện', { exact: true })).toBeVisible();
  await evidence(g.page, 'TC-084', 1);
  // 3. GV tải lại
  await g.page.reload();
  await expect(g.page.getByText('Tổng: 3 lời cầu nguyện', { exact: true })).toBeVisible();
  const after = await prayerRows(g.page);
  expect(after[0]!.text).toBe('Lời mới vừa gửi');
  expect(after.slice(1)).toEqual(before);
  await evidence(g.page, 'TC-084', 2);
});
