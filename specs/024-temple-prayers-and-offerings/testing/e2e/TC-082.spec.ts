import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, newWorkspace } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-12.4] TC-082 a workspace without prayers: the empty line and "Tổng: 0 lời cầu nguyện", no table', async ({ browser }) => {
  test.setTimeout(60_000);
  const g = await newWorkspace(browser);
  // 1. Mở T29
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Chưa có lời cầu nguyện nào. Học viên gửi lời cầu nguyện ở Chùa trong mục Giải trí.', { exact: true })).toBeVisible();
  await expect(g.page.getByText('Tổng: 0 lời cầu nguyện', { exact: true })).toBeVisible();
  await expect(g.page.getByRole('table')).toHaveCount(0);
  await evidence(g.page, 'TC-082', 1);
});
