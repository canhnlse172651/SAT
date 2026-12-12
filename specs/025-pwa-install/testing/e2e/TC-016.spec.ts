import { expect, test } from '@playwright/test';
import { DESKTOP, S05, classWithSet, closeOpened, evidence, gvPage, guide, hvPage, installButton } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.6] TC-016 HV on iPhone doing S05 (answers chosen, not submitted), "Cài ứng dụng" then "Đã hiểu": still S05, answers kept', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const h = await hvPage(browser, { device: 'iphone' }, data.students[0]);
  // 1. Mở S05, chọn vài đáp án (chưa nộp)
  await h.page.goto(S05(data.cls, data.sets[0]!));
  await h.page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  const a1 = h.page.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio', { name: /xin chào/ });
  await a1.check();
  await expect(a1).toBeChecked();
  const url = h.page.url();
  // 2. Chọn "Cài ứng dụng", rồi "Đã hiểu"
  await installButton(h.page).click();
  await expect(guide(h.page)).toBeVisible();
  await guide(h.page).getByRole('button', { name: 'Đã hiểu' }).click();
  await expect(guide(h.page)).toHaveCount(0);
  expect(h.page.url()).toBe(url);
  await expect(a1).toBeChecked();
  await expect(h.page.getByRole('button', { name: /Nộp bài/ }).first()).toBeVisible();
  await evidence(h.page, 'TC-016', 1);
});
