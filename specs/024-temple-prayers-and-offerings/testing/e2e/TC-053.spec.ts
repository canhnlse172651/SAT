import { expect, test } from '@playwright/test';
import { api, call, closeOpened, gv, myPrayers, newHv, prayApi, uid } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-8.3] TC-053 no way to change or delete a recorded prayer: 404 for every request, content / time / sender unchanged', async ({ browser }) => {
  test.setTimeout(60_000);
  const hv = await newHv(browser);
  const text = `Lời không đổi ${uid()}`;
  const sent = await prayApi(hv.page, text);
  expect(sent.status).toBe(201);
  const X = sent.body.prayer.id as string;
  const at = sent.body.prayer.at as string;
  const g = await gv(browser);
  const row0 = (await api(g.page, 'GET', `/api/temple-prayers?q=${encodeURIComponent(text)}`)).items[0];
  expect(row0.studentName).toBe(hv.name);
  // 1. HV PATCH / DELETE /api/temple/prayers/X
  const out: Record<string, number> = {};
  out['HV PATCH'] = (await call(hv.page, 'PATCH', `/api/temple/prayers/${X}`, { text: 'Đã sửa', at: new Date(0).toISOString() })).status;
  out['HV PUT'] = (await call(hv.page, 'PUT', `/api/temple/prayers/${X}`, { text: 'Đã sửa' })).status;
  out['HV DELETE'] = (await call(hv.page, 'DELETE', `/api/temple/prayers/${X}`)).status;
  // 2. GV PUT / DELETE /api/temple-prayers/X
  out['GV PUT'] = (await call(g.page, 'PUT', `/api/temple-prayers/${X}`, { text: 'Đã sửa', studentId: hv.id })).status;
  out['GV DELETE'] = (await call(g.page, 'DELETE', `/api/temple-prayers/${X}`)).status;
  console.log(JSON.stringify(out));
  for (const s of Object.values(out)) expect(s).toBe(404);
  // the GV's only change (AC-13.6, "Đã đọc") carries no content: extra fields are ignored
  const mark = await call(g.page, 'PATCH', `/api/temple-prayers/${X}`, { read: false, text: 'Đã sửa', at: new Date(0).toISOString() });
  console.log('GV PATCH (read flag only) →', mark.status);
  // nội dung, thời điểm, người gửi không đổi
  const mine = await myPrayers(hv.page);
  expect(mine).toEqual([{ id: X, at, text }]);
  const row = (await api(g.page, 'GET', `/api/temple-prayers?q=${encodeURIComponent(text)}`)).items[0];
  expect({ id: row.id, at: row.at, text: row.text, studentId: row.studentId, studentName: row.studentName }).toEqual({
    id: X,
    at,
    text,
    studentId: hv.id,
    studentName: hv.name,
  });
});
