import { expect, test } from '@playwright/test';
import { e3, evidence, freshStudents, gvPage, hvPage, mcq, newClass, reading, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-9.16] TC-130 1280 px question card: "Câu trước" · heading "Câu n/3" · "Câu sau", one question, save state and "Nộp bài"', async ({
  browser,
}) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-130 ${uid()}`;
  // E3 with question 3 a reading question.
  const base = e3();
  const content = {
    ...base,
    questions: [
      ...base.questions.slice(0, 2),
      reading('Đọc đoạn văn và trả lời', '我叫小明。我是学生。我家有四口人。'.repeat(40), [
        mcq('小明 là ai?', [{ text: 'Giáo viên' }, { text: 'Học sinh', correct: true }]),
      ]),
    ],
  };
  await scheduledExam(page, { name, classIds: [A.id], content });
  const hv = await hvPage(browser, h!, { viewport: { width: 1280, height: 800 } });
  const p = hv.page;
  await startOnScreen(p, name);
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  const box = async (l: ReturnType<typeof p.locator>) => (await l.boundingBox())!;

  // 1. The card on question 2.
  const prev = p.getByRole('button', { name: '‹ Câu trước' });
  const next = p.getByRole('button', { name: 'Câu sau ›' });
  const head = p.getByRole('heading', { name: 'Câu 2/3', exact: true });
  await expect(head).toBeVisible();
  await expect(p.getByRole('button', { name: /^Câu \d\/3$/ }), 'the title is not a button').toHaveCount(0);
  const [bp, bh, bn] = [await box(prev), await box(head), await box(next)];
  expect(bp.x + bp.width).toBeLessThan(bh.x);
  expect(bh.x + bh.width).toBeLessThan(bn.x);
  expect(Math.abs(bp.y + bp.height / 2 - (bh.y + bh.height / 2)), 'same row').toBeLessThan(12);
  await expect(p.getByRole('region', { name: 'Câu 2' })).toBeVisible();
  await expect(p.getByRole('region', { name: /^Câu [13]$/ })).toHaveCount(0);
  const submit = p.getByRole('button', { name: 'Nộp bài' });
  const q2 = await box(p.getByRole('region', { name: 'Câu 2' }));
  const bs = await box(submit);
  expect(bs.y, '"Nộp bài" below the question').toBeGreaterThan(q2.y + q2.height - 1);
  expect(bs.x, '"Nộp bài" on the right').toBeGreaterThan(bn.x - 20);
  await head.click();
  await expect(p.getByRole('dialog')).toHaveCount(0);
  await expect(p.getByRole('alertdialog')).toHaveCount(0);
  await expect(head).toBeVisible();
  await evidence(p, 'TC-130', 1);

  // 2. "Câu sau": the reading question in two columns.
  await next.click();
  await expect(p.getByRole('heading', { name: 'Câu 3/3', exact: true })).toBeVisible();
  const passage = p.getByRole('region', { name: 'Câu 3', exact: true }).getByText('我叫小明。我是学生。', { exact: false }).first();
  const sub = p.getByRole('region', { name: 'Câu 3.1' });
  const [pa, sb] = [await box(passage), await box(sub)];
  expect(pa.x + pa.width, 'passage left').toBeLessThanOrEqual(sb.x + 1);
  // 3. Answer and wait for the save: the foot row shows "Đã lưu lúc HH:mm:ss" left of "Nộp bài".
  await sub.getByRole('radio', { name: /Học sinh/ }).click();
  const saved = p.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d$/);
  await expect(saved).toBeVisible({ timeout: 10_000 });
  const [bsv, bsub] = [await box(saved), await box(submit)];
  expect(bsv.x + bsv.width, 'save state left of "Nộp bài"').toBeLessThan(bsub.x);
  expect(Math.abs(bsv.y + bsv.height / 2 - (bsub.y + bsub.height / 2)), 'same row').toBeLessThan(24);
  await evidence(p, 'TC-130', 2);
  // 4. "Nộp bài".
  await submit.click();
  await expect(p.getByRole('alertdialog', { name: 'Nộp bài thi?' })).toBeVisible();
  await evidence(p, 'TC-130', 3);
});
