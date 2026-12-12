import { expect, test } from '@playwright/test';
import { T04, classWithSet, closeOpened, evidence, expectOfflineState, gvPage, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.3] TC-029 offline state after using T04 holds no name, email, workspace, class, lesson, score, xu or message', async ({ browser }) => {
  test.setTimeout(90_000);
  const { ctx, page } = await gvPage(browser);
  const data = await classWithSet(page);
  // Đã dùng T04 trước đó
  await page.goto(T04(data.cls));
  const className = (await page.getByRole('heading', { level: 1 }).first().innerText()).split('\n')[0]!.trim();
  await page.getByRole('tab', { name: /Học viên/ }).click();
  await expect(page.getByRole('tabpanel', { name: /Học viên/ })).toBeVisible();
  await waitSw(page);
  const curName = await page.evaluate(async (cur) => (await (await fetch(`/api/curricula/${cur}`)).json()).name as string, data.cur);
  // 1. setOffline(true), tải lại
  await ctx.setOffline(true);
  await page.reload();
  await expect(offlineHeading(page)).toBeVisible({ timeout: 3000 });
  await expectOfflineState(page);
  const html = await page.content();
  const text = await page.locator('body').innerText();
  for (const secret of ['Cô Lan', 'lan@sat.dev', 'Workspace của Cô Lan', className, curName, 'Bài 1', 'hv1@sat.dev', 'Học viên']) {
    expect(html.includes(secret), `"${secret}" in the offline page`).toBe(false);
  }
  expect(text).not.toMatch(/\bxu\b|điểm|Điểm/);
  // only the state's own texts
  expect(text.replace(/\s+/g, ' ').trim()).toBe(
    'Không có kết nối mạng Kiểm tra Wi-Fi hoặc dữ liệu di động rồi thử lại. Thử lại',
  );
  await evidence(page, 'TC-029', 1);
});
