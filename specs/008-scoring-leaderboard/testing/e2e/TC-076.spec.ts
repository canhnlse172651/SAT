/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { addToClass, closeOpened, deadline, gvPage, hvPage, learnRanking, newClass, r1, student, submitScore, uid } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-7.11] TC-076 the figures around the podium stand in class-join order', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page: gv } = await gvPage(browser);
  // Class C: the GV adds Hà, Khoa, Linh, Minh one after the other (Minh highest, Hà lowest), then 3 HV with higher points.
  const t = uid();
  const names = ['Phạm Thu Hà', 'Ngô Văn Khoa', 'Đặng Thị Linh', 'Bùi Văn Minh'];
  const ids: string[] = [];
  for (const n of names) ids.push(await student(gv, n));
  const tops: string[] = [];
  for (const n of ['Top Một', 'Top Hai', 'Top Ba']) tops.push(await student(gv, `${n} ${t}`));
  const r = await r1(gv);
  const C = await newClass(gv, r.cur, [ids[0]!]);
  for (const id of ids.slice(1)) await addToClass(gv, C.id, [id]);
  for (const id of tops) await addToClass(gv, C.id, [id]);
  await deadline(gv, C.id, r.sets.S1a);
  const pages = [];
  for (const [k, id] of ids.entries()) {
    const p = (await hvPage(browser, id)).page;
    pages.push(p);
    await submitScore(p, C.id, r.sets.S1a, k + 1, 10);
  }
  for (const [k, id] of tops.entries()) await submitScore((await hvPage(browser, id)).page, C.id, r.sets.S1a, 10 - k, 10);

  // 1. Hà calls GET /api/learn/ranking/<C>. 2. `figures.crowd`.
  const body = await learnRanking(pages[0]!, C.id);
  expect(body.top.slice(0, 3).map((x: any) => x.id)).toEqual(tops);
  const crowd = body.figures.crowd as any[];
  expect(crowd).toHaveLength(4);
  // Class-join order (Hà, Khoa, Linh, Minh) — not by points (Minh, Linh, Khoa, Hà) nor by name; Hà's entry has `me: true`.
  expect(crowd.map((c) => c.name)).toEqual(['HaTP', 'KhoaVN', 'LinhTD', 'MinhVB']);
  expect(crowd.map((c) => c.me)).toEqual([true, false, false, false]);
});
