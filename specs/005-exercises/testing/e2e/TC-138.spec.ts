import { expect, test } from '@playwright/test';
import {
  api, draftSet, gvPage, itemOf, match, newCurriculum, newLesson, otherGvPage, png, saveItem, set, setContent, upload,
} from './helpers';

test('[005:AC-8.8] TC-138 API: images of Cột B items and distractors are checked, stored and publishable', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const cur = await newCurriculum(gv);
  const les = await newLesson(gv, cur.id);
  const setId = await draftSet(gv, les.id, 'Bộ nối API', set([match('Nối', [['电视剧', 'phim bộ'], ['电影', 'phim lẻ']], ['sách'])]));
  const img = (await upload(gv, 'phim-bo.png', png())).body;
  const other = await otherGvPage(browser);
  const foreign = (await upload(other.page, 'la.png', png())).body;
  expect(img.id).toMatch(/^[a-f0-9]{24}$/);
  expect(foreign.id).toMatch(/^[a-f0-9]{24}$/);
  const before = await itemOf(gv, les.id, setId);
  const c0 = before.content;

  // 1. pairs[0].bImage = the image of another workspace: 422 "Chưa lưu được: Tệp không hợp lệ", the set unchanged.
  const bad = structuredClone(c0);
  bad.questions[0].pairs[0].bImage = foreign;
  const r1 = await saveItem(gv, les.id, setId, 'Bộ nối API', bad);
  expect(r1.status, JSON.stringify(r1.body)).toBe(422);
  expect(r1.body.error.message).toBe('Chưa lưu được: Tệp không hợp lệ');
  const after1 = await itemOf(gv, les.id, setId);
  expect(after1.version).toBe(before.version);
  expect(after1.content.questions[0].pairs[0].bImage ?? null).toBeNull();

  // 2. pairs[0].bImage = img with b = "", distractors[0].image = img with text = "" (a forged name / size is replaced).
  const good = structuredClone(c0);
  good.questions[0].pairs[0].bImage = { ...img, name: 'gia-mao.png', size: 1 };
  good.questions[0].pairs[0].b = '';
  good.questions[0].distractors[0].image = img;
  good.questions[0].distractors[0].text = '';
  const r2 = await saveItem(gv, les.id, setId, 'Bộ nối API', good);
  expect(r2.status, JSON.stringify(r2.body)).toBe(200);
  const q = (await setContent(gv, les.id, setId)).questions[0];
  expect([q.pairs[0].b, q.pairs[0].bImage.id, q.pairs[0].bImage.name, q.pairs[0].bImage.size]).toEqual(['', img.id, img.name, img.size]);
  expect([q.distractors[0].text, q.distractors[0].image.id, q.distractors[0].image.name, q.distractors[0].image.size]).toEqual([
    '',
    img.id,
    img.name,
    img.size,
  ]);
  expect(img.name).toBe('phim-bo.png');

  // 3. Publish: image-only items are not empty.
  const cur2 = await itemOf(gv, les.id, setId);
  const r3 = await api(gv, 'POST', `/api/lessons/${les.id}/items/${setId}/publish`, {
    expectedVersion: cur2.version,
    title: cur2.title,
    content: cur2.content,
  });
  expect(r3).toBeTruthy();
  expect((await itemOf(gv, les.id, setId)).status).toBe('published');
});
