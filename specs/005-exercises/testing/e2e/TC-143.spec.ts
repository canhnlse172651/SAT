import { expect, test } from '@playwright/test';
import { call, draftSet, gvPage, itemOf, mcq, newCurriculum, newLesson, saveItem, set, translate } from './helpers';

test('[005:AC-25.2] TC-143 API: publishing refuses a "Dịch câu" without answers or with an empty one', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const cur = await newCurriculum(gv);
  const les = await newLesson(gv, cur.id);
  const setId = await draftSet(gv, les.id, 'Dịch API', set([mcq('Tạm', [{ text: 'A', correct: true }, { text: 'B' }])]));
  const publish = async () => {
    const it = await itemOf(gv, les.id, setId);
    return call(gv, 'POST', `/api/lessons/${les.id}/items/${setId}/publish`, { expectedVersion: it.version, title: it.title, content: it.content });
  };

  // 1. No answer: the draft saves, publishing is refused with "Câu 1: Hãy nhập ít nhất 1 đáp án".
  const r1 = await saveItem(gv, les.id, setId, 'Dịch API', set([translate('Tôi là người Việt.', [])]));
  expect(r1.status, JSON.stringify(r1.body)).toBe(200);
  const p1 = await publish();
  expect(p1.status, JSON.stringify(p1.body)).toBeGreaterThanOrEqual(400);
  expect(JSON.stringify(p1.body)).toContain('Câu 1: Hãy nhập ít nhất 1 đáp án');
  expect((await itemOf(gv, les.id, setId)).status).toBe('draft');
  // 2. Answers "我是越南人。" and "  ": refused with "Câu 1: Đáp án 2 đang trống".
  const r2 = await saveItem(gv, les.id, setId, 'Dịch API', set([translate('Tôi là người Việt.', ['我是越南人。', '  '])]));
  expect(r2.status, JSON.stringify(r2.body)).toBe(200);
  const p2 = await publish();
  expect(p2.status, JSON.stringify(p2.body)).toBeGreaterThanOrEqual(400);
  expect(JSON.stringify(p2.body)).toContain('Câu 1: Đáp án 2 đang trống');
  expect((await itemOf(gv, les.id, setId)).status).toBe('draft');
});
