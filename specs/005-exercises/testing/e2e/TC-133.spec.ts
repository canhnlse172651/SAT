import { expect, test } from '@playwright/test';
import {
  S05, S06, T09, T14, T21, classWithSets, evidence, gvPage, hvPage, review, setBlock, shownOptions, shuffleSetX, studentIds,
} from './helpers';

test('[005:AC-24.3] TC-133 S06 and T14 keep the order the HV saw; T09 and T21 the authored order', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  const x = shuffleSetX();
  const d = await classWithSets(gv, [{ title: 'Bộ xáo X', content: x.content }], { students: [hv1!] });
  const setId = d.sets[0]!;
  // As TC-132: HV1 is doing X with shuffled options.
  const { page } = await hvPage(browser, hv1!);
  await page.goto(S05(d.cls, setId));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();

  // 1. HV1 answers: question 1 its correct option wherever it is shown, question 2 a wrong one, 3.1 correct, 3.2 correct.
  const pick = async (region: string, text: string) => {
    const shown = await shownOptions(page, region);
    const o = shown.find((s) => s.text === text)!;
    await page.getByRole('region', { name: region, exact: true }).getByRole('radio', { name: new RegExp(`^${o.label}\\s*${text}`) }).click();
    return shown;
  };
  const q1 = await pick('Câu 1', 'pháp luật');
  const q2 = await pick('Câu 2', 'tình bạn');
  const q31 = await pick('Câu 3.1', 'bạn bè');
  await page.getByRole('region', { name: 'Câu 3.2', exact: true }).getByRole('textbox').first().fill('爱');
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(page).toHaveURL(new RegExp(`${S06(d.cls, setId)}$`));
  const L = (shown: typeof q1, text: string) => `${shown.find((s) => s.text === text)!.label}. ${text}`;
  const lines = (who: 'Bạn trả lời' | 'Câu trả lời') => [
    `${who}: ${L(q1, 'pháp luật')}`,
    `Đáp án đúng: ${L(q1, 'pháp luật')}`,
    `${who}: ${L(q2, 'tình bạn')}`,
    `Đáp án đúng: ${L(q2, 'tình yêu')}`,
    `${who}: ${L(q31, 'bạn bè')}`,
    `Đáp án đúng: ${L(q31, 'bạn bè')}`,
  ];
  // S06: letters as HV1 saw them; question 1 "Đúng", full points.
  for (const t of lines('Bạn trả lời')) await expect(page.getByText(t, { exact: true }).first()).toBeVisible();
  const rows = (await review(page, d.cls, setId)).body.rows;
  expect([rows[0].verdict, rows[0].earned, rows[0].max]).toEqual(['correct', 1, 1]);
  await expect(page.getByText('1 / 1 điểm').first()).toBeVisible();
  await evidence(page, 'TC-133', 1);

  // 2. GV opens T14 of HV1's submission: same letters.
  await gv.goto(T14(d.cls, hv1!, setId));
  for (const t of lines('Câu trả lời')) await expect(gv.getByText(t, { exact: true }).first()).toBeVisible();
  await evidence(gv, 'TC-133', 2);

  // 3. T09 (edit-only, no "Xem trước" there — AC-1.15) and T21 show the authored order (A = the key of question 1).
  await gv.goto(T09(d.cur, d.les));
  const q = setBlock(gv, 1).getByRole('region', { name: 'Câu 1', exact: true });
  for (const [k, text] of x.authored.q1.entries())
    await expect(q.getByRole('textbox', { name: `Phương án ${'ABCDEF'[k]}` })).toHaveValue(text);
  await gv.goto(T21(d.cur, d.les));
  await gv.getByRole('tab', { name: /^Bài tập/ }).click();
  // V23: T21 lists the sets as on S11; the set opens like S05 (all 3 questions on page 1).
  await gv.getByRole('tabpanel').getByRole('button', { name: /Bộ xáo X/ }).click();
  const art = gv.getByRole('tabpanel');
  const authored = (xs: readonly string[]) => xs.map((text, k) => ({ label: 'ABCDEF'[k], text }));
  expect(await shownOptions(art, 'Câu 1')).toEqual(authored(x.authored.q1));
  expect(await shownOptions(art, 'Câu 2')).toEqual(authored(x.authored.q2));
  expect(await shownOptions(art, 'Câu 3.1')).toEqual(authored(x.authored.q31));
  await evidence(gv, 'TC-133', 3);
});
