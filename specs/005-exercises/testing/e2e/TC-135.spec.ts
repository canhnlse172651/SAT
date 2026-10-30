import { expect, test } from '@playwright/test';
import {
  S05, S06, T09, classWithSets, doSet, evidence, gvPage, hvPage, mcq, review, saveAnswers, set, setBlock, setContent, shownOptions,
  start,
} from './helpers';

const SWITCH = 'Xáo thứ tự phương án';

test('[005:AC-24.4] TC-135 switching shuffling on or off later: no re-grade, started attempts keep their order', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page: gv } = await gvPage(browser);
  const Q1 = ['pháp luật', 'kinh tế', 'văn hóa', 'lịch sử'];
  const Q2 = ['tình yêu', 'tình bạn', 'gia đình'];
  const content = set([
    mcq('法律 nghĩa là gì?', Q1.map((text, k) => ({ text, correct: k === 0 }))),
    mcq('爱情 nghĩa là gì?', Q2.map((text, k) => ({ text, correct: k === 0 }))),
  ]);
  const d = await classWithSets(gv, [{ title: 'Bộ X', content }]);
  const setId = d.sets[0]!;
  const [hv1, hv2, hv3] = d.students;
  const c = await setContent(gv, d.les, setId);
  // HV1 submitted (score), HV2 is doing X with question 1 saved.
  const { page: p1 } = await hvPage(browser, hv1!);
  await doSet(p1, d.cls, setId, { [c.questions[0].id]: { optionIds: [c.questions[0].options[0].id] } });
  const score1 = (await review(p1, d.cls, setId)).body.score;
  const { page: p2 } = await hvPage(browser, hv2!);
  expect((await start(p2, d.cls, setId)).status).toBeLessThan(300);
  expect((await saveAnswers(p2, d.cls, setId, { [c.questions[0].id]: { optionIds: [c.questions[0].options[1].id] } }, 0)).status).toBeLessThan(300);

  // 1. GV switches "Xáo thứ tự phương án" on, "Lưu thay đổi": saved at once, no re-grade question, no lock refusal.
  await gv.goto(T09(d.cur, d.les));
  const block = setBlock(gv, 1);
  await block.getByRole('switch', { name: SWITCH }).click();
  await block.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(block.getByText(/^Đã lưu lúc/)).toBeVisible();
  await expect(gv.getByRole('alertdialog')).toHaveCount(0);
  await expect(gv.getByText(/Chấm lại và lưu\?/)).toHaveCount(0);
  expect((await setContent(gv, d.les, setId)).shuffleOptions).toBe(true);
  await evidence(gv, 'TC-135', 1);

  // 2. HV1: S06 score unchanged, no "Điểm đã được cập nhật …"; HV2 reloads S05: authored order, answer kept, no update notice.
  await p1.goto(S06(d.cls, setId));
  await expect(p1.getByRole('heading', { name: 'Câu 1' }).or(p1.getByText('Câu 1 · Trắc nghiệm'))).toBeVisible();
  await expect(p1.getByText(/Điểm đã được cập nhật/)).toHaveCount(0);
  expect((await review(p1, d.cls, setId)).body.score).toBe(score1);
  await p2.goto(S05(d.cls, setId));
  await p2.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await p2.getByRole('button', { name: /^Câu 1 · / }).click();
  expect((await shownOptions(p2, 'Câu 1')).map((o) => o.text)).toEqual(Q1);
  await expect(p2.getByRole('radio', { name: /^B\s*kinh tế/ })).toBeChecked();
  await expect(p2.getByText('Bộ bài tập vừa được giáo viên cập nhật. Hãy kiểm tra lại câu trả lời.')).toHaveCount(0);
  await evidence(p2, 'TC-135', 2);

  // 3. HV3 "Bắt đầu làm": shuffled.
  const { page: p3 } = await hvPage(browser, hv3!);
  await p3.goto(S05(d.cls, setId));
  await p3.getByRole('button', { name: 'Bắt đầu làm' }).click();
  const o3 = await shownOptions(p3, 'Câu 1');
  expect(o3.map((o) => o.text)).not.toEqual(Q1);
  await evidence(p3, 'TC-135', 3);

  // 4. GV switches it off, "Lưu thay đổi": no re-grade question; HV3 reloads: still the shuffled order of its attempt.
  await gv.reload();
  await setBlock(gv, 1).getByRole('switch', { name: SWITCH }).click();
  await setBlock(gv, 1).getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(setBlock(gv, 1).getByText(/^Đã lưu lúc/)).toBeVisible();
  await expect(gv.getByRole('alertdialog')).toHaveCount(0);
  expect((await setContent(gv, d.les, setId)).shuffleOptions).toBe(false);
  await p3.reload();
  await p3.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await p3.getByRole('button', { name: /^Câu 1 · / }).click();
  expect(await shownOptions(p3, 'Câu 1')).toEqual(o3);
  await evidence(p3, 'TC-135', 4);
});
