import { expect, test } from '@playwright/test';
import {
  LESSON,
  S05,
  S11,
  T04,
  choose,
  curriculum,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  s05,
  saveStatus,
  seedIds,
  setDeadline,
  setRow,
  shot,
  useCleanup,
} from './helpers';

useCleanup();

test('TC062 [003:AC-18.2] [005:AC-21.6] [003:AC-16.3] [003:AC-17.5] [005:AC-21.7] Ẩn section Bài tập khi HV đang làm dở → lần lưu kế tiếp "Bài tập này hiện không khả dụng…", về S11; hiện lại → tiếp tục với câu đã lưu', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E15');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E15 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  const hv = await hvPage(browser, ids.hv1);
  const main = s05(hv);
  await hv.goto(S05(cls.id, g.set));
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await goToQuestion(hv, 2);
  await hv.waitForTimeout(1200);

  // 1. GV: T04 → Nội dung → "Ẩn với lớp" on the Bài tập cell of Bài 1.
  await gv.goto(T04(cls.id, 'noi-dung'));
  await gv.getByRole('button', { name: `Ẩn với lớp: Bài tập của ${LESSON}` }).click();
  const dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText(`Ẩn «Bài tập» của «${LESSON}» với lớp Lớp HSK1-E15 Sáng?`);
  await expect(dlg).toContainText(
    '1 học viên đang làm dở bài tập trong phần này — câu trả lời đã lưu được giữ lại nhưng không nộp được cho tới khi bạn hiện lại.',
  );
  await shot(gv, 'TC062', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Ẩn với lớp' }).click();
  await expect(
    gv.getByRole('button', { name: `Hiện với lớp: Bài tập của ${LESSON}` }),
  ).toBeVisible();
  await expect(gv.getByText('Đang ẩn', { exact: true }).first()).toBeVisible();
  await shot(gv, 'TC062', 2);

  // 3. ≥ 5 s later the HV (still on Câu 2) chooses "Cảm ơn".
  await hv.waitForTimeout(5000);
  await choose(hv, 'Cảm ơn');
  await expect(
    hv.getByText('Bài tập này hiện không khả dụng. Câu trả lời đã lưu của bạn được giữ lại.'),
  ).toBeVisible();
  await shot(hv, 'TC062', 3);
  // Soft: the redirect is checked, the remaining expected results still run (NG evidence).
  await expect
    .soft(hv, 'HV is taken back to S11 of Bài 1')
    .toHaveURL(new RegExp(`${S11(cls.id, g.les)}(\\?.*)?$`), { timeout: 10_000 });
  await shot(hv, 'TC062', '3b');
  // S11 of Bài 1 no longer has the "Bài tập" tab.
  await hv.goto(S11(cls.id, g.les));
  await expect(
    hv
      .getByRole('tab', { name: /Bài học/ })
      .or(hv.getByText('Chào hỏi'))
      .first(),
  ).toBeVisible();
  await expect(hv.getByRole('tab', { name: /Bài tập/ })).toHaveCount(0);
  await shot(hv, 'TC062', '3c');

  // 4. S05 by its address → A05 with a way back to S02.
  await hv.goto(S05(cls.id, g.set));
  await expect(hv.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible();
  await expect(hv.getByRole('link', { name: /Về trang lớp/ })).toBeVisible();
  await expect(hv.getByText('你好?')).toHaveCount(0);
  await shot(hv, 'TC062', 4);

  // 5. GV: "Hiện với lớp" → confirm.
  await gv.getByRole('button', { name: `Hiện với lớp: Bài tập của ${LESSON}` }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Hiện với lớp' }).click();
  await expect(gv.getByRole('button', { name: `Ẩn với lớp: Bài tập của ${LESSON}` })).toBeVisible();
  await shot(gv, 'TC062', 5);

  // 6. ≥ 5 s later: S11 tab Bài tập → set → "Tiếp tục làm".
  await hv.waitForTimeout(5000);
  await openExerciseTab(hv, cls.id, g.les);
  await expect(setRow(hv)).toContainText('Hạn nộp 05/11');
  await expect(setRow(hv)).toContainText('Đang làm');
  await setRow(hv).click();
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(hv, 1);
  await expect(hv.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await goToQuestion(hv, 2);
  await expect(hv.getByRole('radio', { checked: true })).toHaveCount(0);
  await shot(hv, 'TC062', 6);
});
