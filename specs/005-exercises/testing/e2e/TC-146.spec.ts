import { expect, test } from '@playwright/test';
import { classWithSets, doSet, hvPage, review, set, setContent, translate, workspaceWithStudents } from './helpers';

test('[005:AC-25.4] TC-146 API: "Dịch câu" ignores spaces and Chinese / Vietnamese / Latin punctuation, nothing else', async ({ browser }) => {
  test.setTimeout(150_000);
  const ws = await workspaceWithStudents(browser, 7);
  const d = await classWithSets(ws.page, [{ title: 'Bộ dịch API', content: set([translate('Tôi thích xem phim.', ['我喜欢看电影。', 'Tôi thích, phim!'])]) }], {
    students: ws.students,
  });
  const setId = d.sets[0]!;
  const q = (await setContent(ws.page, d.les, setId)).questions[0];
  const want: [string, boolean][] = [
    ['我喜欢看电影', true],
    ['我 喜欢 看 电影 ...', true],
    ['我喜欢看电影。。。', true],
    ['我喜欢看电视', false],
    ['tôi thích phim', true],
    ['TÔI THÍCH PHIM', true],
    ['Tôi thích phim?', true],
  ];
  // 1–2. One HV per answer: submit, then GET …/review.
  const got: [string, string, number][] = [];
  for (const [k, [text]] of want.entries()) {
    const { page, ctx } = await hvPage(browser, ws.students[k]!);
    await doSet(page, d.cls, setId, { [q.id]: { text } });
    const r = (await review(page, d.cls, setId)).body.rows[0];
    got.push([text, r.verdict, r.earned]);
    await ctx.close();
  }
  expect(got).toEqual(want.map(([text, ok]) => [text, ok ? 'correct' : 'wrong', ok ? 1 : 0]));
});
