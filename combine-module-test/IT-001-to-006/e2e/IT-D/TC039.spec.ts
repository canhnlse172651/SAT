import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S05,
  S11,
  T04,
  countingSet,
  exSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  sectionToggle,
  see,
  setDeadline,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC039 [003:AC-16.3] [003:AC-18.2] [005:AC-21.6] [005:AC-21.7] HV đang làm dở S05 khi GV ẩn "Bài tập" → nộp bị từ chối "Bài tập này hiện không khả dụng…", câu đã lưu còn sau khi hiện lại', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D12');
  const les = await newLesson(g, cur.id);
  await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  const b2 = await exSet(g, les.id, 'Bộ 2 · Số đếm', countingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D12 Sáng', cur.id, [hv1]);
  await setDeadline(g, cls.id, b2, '2026-10-31');
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');
  const h = hv.page;

  // Precondition: HV on S05 after "Bắt đầu làm", "一" chosen on question 1 and saved.
  await h.goto(S05(cls.id, b2));
  await h.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await h.getByRole('radio', { name: /一/ }).check();
  await expect(h.getByRole('status').filter({ hasText: /Đã lưu/ })).toBeVisible({
    timeout: 15_000,
  });
  await h.getByRole('button', { name: 'Câu sau' }).click();

  // 1. GV "Ẩn với lớp" on Bài tập: the dialog names the HV with an attempt in progress.
  await g.goto(T04(cls.id, 'noi-dung'));
  await sectionToggle(g, 'Bài tập').click();
  const dlg = g.getByRole('alertdialog');
  await expect(dlg).toContainText(
    '1 học viên đang làm dở bài tập trong phần này — câu trả lời đã lưu được giữ lại nhưng không nộp được cho tới khi bạn hiện lại.',
  );
  await shot(g, 'TC039', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Ẩn với lớp' }).click();
  await see(g, 'Đã ẩn «Bài tập» của «Bài 1 · 你好» với lớp');
  await expect(
    g
      .getByRole('button', { name: 'Hiện với lớp: Bài tập của Bài 1 · 你好' })
      .locator('xpath=ancestor::td[1]')
      .getByText('Đang ẩn', { exact: true }),
  ).toBeVisible();

  // 3. ≥ 5 s later the HV (still on S05) answers question 2 and submits.
  await g.waitForTimeout(5_000);
  await h.getByRole('radio', { name: /二/ }).click();
  const submit = h.getByRole('button', { name: 'Nộp bài' });
  // The autosave of "二" may already have been refused, which disables "Nộp bài" — either way nothing is submitted.
  if (await submit.isEnabled()) {
    await submit.click();
    const confirm = h.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' });
    if (await confirm.isVisible({ timeout: 3_000 }).catch(() => false)) await confirm.click();
  } else
    test
      .info()
      .annotations.push({
        type: 'note',
        description: '"Nộp bài" disabled after the refused autosave',
      });
  await see(h, 'Bài tập này hiện không khả dụng. Câu trả lời đã lưu của bạn được giữ lại.');
  await h.waitForTimeout(2_000);
  await shot(h, 'TC039', 3);
  // Expected: the HV is taken back to S11 of the Bài (003 AC-18.2) without its Bài tập tab.
  await expect
    .soft(h, 'HV is sent back to S11 after the refusal')
    .toHaveURL(new RegExp(`${S11(cls.id, les.id)}(\\?.*)?$`));
  if (!h.url().includes(`/bai/${les.id}`)) await h.goto(S11(cls.id, les.id)); // keep checking the rest
  await expect(h.locator('[data-screen="S11"]')).toBeVisible();
  await expect(h.getByRole('tab', { name: /^Bài tập/ })).toHaveCount(0);

  // 4. GV shows Bài tập again.
  await sectionToggle(g, 'Bài tập').click();
  await g.getByRole('alertdialog').getByRole('button', { name: 'Hiện với lớp' }).click();
  await see(g, 'Đã hiện «Bài tập» của «Bài 1 · 你好» với lớp');

  // 5. S11 → Bộ 2 "Đang làm" → "Tiếp tục làm": question 1 still "一"; nothing submitted.
  await h.goto(S11(cls.id, les.id));
  await h.getByRole('tab', { name: /^Bài tập/ }).click();
  const row = hvRow(h, 'Bộ 2 · Số đếm');
  await expect(row.getByText('Đang làm', { exact: true })).toBeVisible();
  await expect(row.getByText(/Đã hoàn thành/)).toHaveCount(0);
  await shot(h, 'TC039', 5);
  await row.click();
  await h.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await h.getByRole('button', { name: /^Câu 1 · / }).click();
  await expect(h.getByRole('radio', { name: /一/ })).toBeChecked();
  await shot(h, 'TC039', 6);
});
