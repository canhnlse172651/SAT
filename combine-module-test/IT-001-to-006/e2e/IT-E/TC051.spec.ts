import { expect, test } from '@playwright/test';
import {
  S05,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  s05,
  seedIds,
  setDeadline,
  setRow,
  shot,
  useCleanup,
} from './helpers';

useCleanup();

test('TC051 [003:AC-23.3] [003:AC-23.2] [005:AC-23.6] [005:AC-17.5] HV chưa làm: 23:59:30 30/10 còn "Hạn hôm nay"/"Chưa làm"; từ 00:00:00 31/10 chuyển "Quá hạn" ở S11 và S05 nhưng vẫn "Bắt đầu làm" được', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E04');
  const cls = await newClass(gv, g.cur, [ids.hv3], 'Lớp HSK1-E04 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-30');
  const hv = await hvPage(browser, ids.hv3);
  const main = s05(hv);

  // 1. 23:59:30 30/10.
  await clockTo(gv, '2026-10-30T23:59:30');
  await openExerciseTab(hv, cls.id, g.les);
  await expect(setRow(hv)).toContainText('Hạn hôm nay');
  await expect(setRow(hv)).toContainText('Chưa làm');
  await shot(hv, 'TC051', 1);

  // 2. 00:00:00 31/10, reload S11.
  await clockTo(gv, '2026-10-31T00:00:00');
  await hv.reload();
  await expect(setRow(hv)).toContainText('Quá hạn');
  await expect(setRow(hv)).toContainText('Hạn nộp 30/10');
  await expect(setRow(hv)).not.toContainText('Hạn hôm nay');
  await expect(setRow(hv)).not.toContainText('Chưa làm');
  await shot(hv, 'TC051', 2);

  // 3. Row → S05.
  await setRow(hv).click();
  await expect(hv).toHaveURL(new RegExp(`${S05(cls.id, g.set)}$`));
  await expect(main.getByText('Hạn nộp 30/10', { exact: true })).toBeVisible();
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Quá hạn');
  await expect(main.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await shot(hv, 'TC051', 3);

  // 4. "Bắt đầu làm" → Câu 1/2; the state stays "Quá hạn" (never "Đang làm").
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect(main.getByText('Câu 1/2', { exact: true })).toBeVisible();
  await expect(main.getByText('Đang làm', { exact: true })).toHaveCount(0);
  await shot(hv, 'TC051', 4);
  await hv.goto(S05(cls.id, g.set));
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Quá hạn');
  await expect(main.getByText('Đang làm', { exact: true })).toHaveCount(0);
  await shot(hv, 'TC051', '4b');
});
