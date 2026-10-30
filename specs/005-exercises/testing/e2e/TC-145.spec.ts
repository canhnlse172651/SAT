/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import {
  S05, S06, T14, classWithSets, doSet, evidence, hvPage, mcq, review, set, setContent, translate, workspaceWithStudents,
} from './helpers';

const KEY = 'Đáp án đúng: 我们俩都喜欢看电视剧。 / 我们两个人都喜欢看电视剧。';

test('[005:AC-25.4] [005:AC-16.4] TC-145 grading "Dịch câu": whole points or 0, every accepted answer shown', async ({ browser }) => {
  test.setTimeout(150_000);
  const ws = await workspaceWithStudents(browser, 4);
  const gv = ws.page;
  const d = await classWithSets(
    gv,
    [
      {
        title: 'Bộ dịch chấm',
        content: set([
          translate('Hai chúng tôi đều thích xem phim truyền hình.', ['我们俩都喜欢看电视剧。', '我们两个人都喜欢看电视剧。'], '', { points: 2 }),
          mcq('法律 nghĩa là gì?', [{ text: 'pháp luật', correct: true }, { text: 'kinh tế' }]),
        ]),
      },
    ],
    { students: ws.students },
  );
  const setId = d.sets[0]!;
  const c = await setContent(gv, d.les, setId);
  const [t, m] = c.questions;
  const right = { optionIds: [m.options[0].id] };

  // 1. HV1 on the screens: "我们俩都喜欢看电视剧" (no punctuation), submit, S06.
  const { page: p1 } = await hvPage(browser, ws.students[0]!);
  await p1.goto(S05(d.cls, setId));
  await p1.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await p1.getByRole('textbox', { name: 'Câu 1 · câu dịch' }).fill('我们俩都喜欢看电视剧');
  await p1.getByRole('button', { name: 'Câu sau' }).click();
  await p1.getByRole('radio', { name: /^A\s*pháp luật/ }).click();
  await p1.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await p1.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(p1).toHaveURL(new RegExp(`${S06(d.cls, setId)}$`));
  const row = (p: typeof p1) => p.getByRole('listitem').filter({ has: p.getByText('Câu 1 · Dịch câu') });
  await expect(row(p1).getByText('Đúng', { exact: true })).toBeVisible();
  await expect(row(p1).getByText('2 / 2 điểm')).toBeVisible();
  await expect(row(p1).getByText('Bạn trả lời: 我们俩都喜欢看电视剧')).toBeVisible();
  await expect(row(p1).getByText(KEY)).toBeVisible();
  await evidence(p1, 'TC-145', 1);

  // HV2, HV3, HV4 submit (HV4 leaves question 1 empty) and open S06.
  const cases: [string, any, string, string, string][] = [
    [ws.students[1]!, { [t.id]: { text: ' 我们 俩，都喜欢看电视剧！ ' }, [m.id]: right }, 'Đúng', '2 / 2 điểm', 'correct'],
    [ws.students[2]!, { [t.id]: { text: '我们两都喜欢看电视剧' }, [m.id]: right }, 'Sai', '0 / 2 điểm', 'wrong'],
    [ws.students[3]!, { [m.id]: right }, 'Chưa trả lời', '0 / 2 điểm', 'unanswered'],
  ];
  for (const [k, [id, answers, chip, pts, verdict]] of cases.entries()) {
    const { page } = await hvPage(browser, id);
    await doSet(page, d.cls, setId, answers);
    const r = (await review(page, d.cls, setId)).body.rows[0];
    expect([r.verdict, r.earned, r.max]).toEqual([verdict, verdict === 'correct' ? 2 : 0, 2]);
    await page.goto(S06(d.cls, setId));
    await expect(row(page).getByText(chip, { exact: true })).toBeVisible();
    await expect(row(page).getByText(pts)).toBeVisible();
    await expect(row(page).getByText(KEY)).toBeVisible();
    if (verdict === 'unanswered') await expect(row(page).getByText('Bạn trả lời: —')).toBeVisible();
    else await expect(row(page).getByText(`Bạn trả lời: ${answers[t.id].text.trim()}`)).toBeVisible();
    await evidence(page, 'TC-145', k + 2);
  }

  // 2. GV: T14 of HV3 — the sentence, HV3's answer and both accepted answers.
  await gv.goto(T14(d.cls, ws.students[2]!, setId));
  const r3 = gv.getByRole('listitem').filter({ has: gv.getByText('Câu 1 · Dịch câu') });
  await expect(r3.getByText('Hai chúng tôi đều thích xem phim truyền hình.')).toBeVisible();
  await expect(r3.getByText('Câu trả lời: 我们两都喜欢看电视剧')).toBeVisible();
  await expect(r3.getByText(KEY)).toBeVisible();
  await expect(r3.getByText('Sai', { exact: true })).toBeVisible();
  await evidence(gv, 'TC-145', 5);
});
