import { expect, test } from '@playwright/test';
import {
  LESSON,
  S02,
  S05,
  SET_TITLE,
  INSTRUCTIONS,
  curriculum,
  deadlineButton,
  deadlinePopover,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  pickDay,
  s05,
  seedIds,
  setRow,
  shot,
  useCleanup,
  T04,
} from './helpers';

useCleanup();

test('TC048 [003:AC-19.9] [003:AC-13.7] [005:AC-23.8] [003:AC-21.3] [005:AC-23.10] [003:AC-23.7] Bộ chưa có hạn → "Chưa mở"; GV đặt hạn ở T04 → HV thấy "Hạn nộp 31/10", "Chưa làm" và bắt đầu làm được', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E01');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E01 Sáng');
  const hv = await hvPage(browser, ids.hv1);

  // 1. S01 → class card → S02.
  await hv.goto('/hv');
  await hv.getByRole('link', { name: /Lớp HSK1-E01 Sáng/ }).click();
  await expect(hv).toHaveURL(new RegExp(`${S02(cls.id)}$`));
  const lessonRow = hv.getByRole('link', { name: new RegExp(LESSON) });
  await expect(lessonRow).toContainText('Bài tập chưa mở');
  await shot(hv, 'TC048', 1);

  // 2. S11 tab Bài tập: the set is disabled, "Chưa mở", "Giáo viên chưa đặt hạn nộp".
  await lessonRow.click();
  await hv.getByRole('tab', { name: /Bài tập/ }).click();
  const closed = hv.getByRole('group', { name: `${SET_TITLE} — Chưa mở` });
  await expect(closed).toBeVisible();
  await expect(closed).toHaveAttribute('aria-disabled', 'true');
  await expect(closed).toContainText(SET_TITLE);
  await expect(closed).toContainText('2 câu');
  await expect(closed).toContainText('Chưa mở');
  await expect(closed).toContainText('Giáo viên chưa đặt hạn nộp');
  await expect(closed).not.toContainText(/Hạn nộp \d|Hạn hôm nay/);
  const url = hv.url();
  await closed.click({ force: true });
  await expect(hv).toHaveURL(url);
  await shot(hv, 'TC048', 2);

  // 3. S05 by its address.
  await hv.goto(S05(cls.id, g.set));
  const main = s05(hv);
  await expect(main.getByText(LESSON)).toBeVisible();
  await expect(main.getByRole('heading', { name: SET_TITLE })).toBeVisible();
  await expect(main.getByText(INSTRUCTIONS)).toBeVisible();
  await expect(main.getByRole('definition').nth(0)).toHaveText('2');
  await expect(main.getByRole('definition').nth(1)).toHaveText(/^2(,0)?$/);
  await expect(main.getByText('Chưa mở', { exact: true })).toBeVisible();
  await expect(main.getByText('Giáo viên chưa đặt hạn nộp', { exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: /Bắt đầu làm|Tiếp tục làm/ })).toHaveCount(0);
  await expect(main.getByRole('radio')).toHaveCount(0);
  await shot(hv, 'TC048', 3);

  // 4. GV: T04 tab Nội dung → "Đặt hạn" → 31/10/2026 → "Áp dụng".
  await gv.goto(T04(cls.id, 'noi-dung'));
  await deadlineButton(gv).click();
  const pop = deadlinePopover(gv);
  await pickDay(pop, '2026-10-31');
  await pop.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(pop).toBeHidden();
  await expect(deadlineButton(gv)).toHaveText('31/10/2026');
  await expect(
    gv.getByText('Đã đặt hạn nộp 23:59 31/10/2026. Nhắc học viên chưa làm lúc 08:00 ngày hạn.', {
      exact: true,
    }),
  ).toBeVisible();
  await shot(gv, 'TC048', 4);

  // 5. After ≥ 5 s the HV reloads S02 and opens S11 tab Bài tập.
  await hv.waitForTimeout(5000);
  await hv.goto(S02(cls.id));
  await expect(hv.getByRole('link', { name: new RegExp(LESSON) })).toBeVisible();
  await expect(hv.getByText('Bài tập chưa mở')).toHaveCount(0);
  await openExerciseTab(hv, cls.id, g.les);
  const row = setRow(hv);
  await expect(row).toContainText('Hạn nộp 31/10');
  await expect(row).toContainText('Chưa làm');
  await expect(row).not.toContainText('Chưa mở');
  await shot(hv, 'TC048', 5);

  // 6. S05: "Hạn nộp 31/10", "Chưa làm", "Bắt đầu làm" → "Câu 1/2".
  await row.click();
  await expect(main.getByText('Hạn nộp 31/10', { exact: true })).toBeVisible();
  await expect(main.getByText('Chưa làm', { exact: true })).toBeVisible();
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect(main.getByText('Câu 1/2', { exact: true })).toBeVisible();
  await expect(main.getByText('你好?')).toBeVisible();
  await shot(hv, 'TC048', 6);
});
