/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { classWithSets, mcq, reading, cloze, set, setContent, start, hvPage, workspaceWithStudents } from './helpers';

test('[005:AC-24.3] TC-134 a set without "Xáo thứ tự phương án" keeps the authored order for every HV', async ({ browser }) => {
  test.setTimeout(120_000);
  const ws = await workspaceWithStudents(browser, 5);
  const content = set([
    mcq('法律 nghĩa là gì?', [{ text: 'pháp luật', correct: true }, { text: 'kinh tế' }, { text: 'văn hóa' }, { text: 'lịch sử' }]),
    reading('Đọc và trả lời', '他们是好朋友。', [
      mcq('他们是什么关系?', [{ text: 'bạn bè', correct: true }, { text: 'vợ chồng' }]),
      cloze('Điền', '好[[朋]]友'),
    ]),
  ]);
  // Y: the switch is left at its default (off).
  const d = await classWithSets(ws.page, [{ title: 'Bộ Y', content }], { students: ws.students });
  const setId = d.sets[0]!;
  const saved = await setContent(ws.page, d.les, setId);
  expect(saved.shuffleOptions).toBe(false);
  const authored = (q: any) => q.options.map((o: any) => o.id);

  // 1–2. Five HV start Y; every option list comes back in the authored order.
  for (const id of ws.students) {
    const { page, ctx } = await hvPage(browser, id);
    const r = await start(page, d.cls, setId);
    expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
    const qs = r.body.questions ?? r.body.attempt?.questions;
    expect(qs[0].options.map((o: any) => o.id)).toEqual(authored(saved.questions[0]));
    expect(qs[1].subs[0].options.map((o: any) => o.id)).toEqual(authored(saved.questions[1].subs[0]));
    await ctx.close();
  }
});
