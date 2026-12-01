import { expect, test } from '@playwright/test';
import { api, call, closeOpened, gv, newHv, newWorkspace, prayApi } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.1] TC-093 the GV of another workspace neither lists nor marks a prayer of workspace 1', async ({ browser }) => {
  test.setTimeout(60_000);
  // Workspace 1 có lời X; GV workspace 2
  const hv = await newHv(browser);
  const text = `Lời X workspace 1 ${Date.now()}`;
  const x = await prayApi(hv.page, text);
  expect(x.status).toBe(201);
  const id = x.body.prayer.id as string;
  const gv1 = await gv(browser);
  const all1 = await api(gv1.page, 'GET', `/api/temple-prayers?q=${encodeURIComponent(text)}`);
  expect(all1.items.map((r: any) => r.id)).toContain(id);
  const gv2 = await newWorkspace(browser);
  // 1. GV2 GET /api/temple-prayers
  const list = await call(gv2.page, 'GET', '/api/temple-prayers');
  expect(list.status).toBe(200);
  expect(list.body.workspaceTotal).toBe(0);
  expect(JSON.stringify(list.body)).not.toContain(id);
  const searched = await call(gv2.page, 'GET', `/api/temple-prayers?q=${encodeURIComponent(text)}`);
  expect(searched.body.items).toEqual([]);
  // 2. GV2 PATCH /api/temple-prayers/X { read: true }
  const patch = await call(gv2.page, 'PATCH', `/api/temple-prayers/${id}`, { read: true });
  console.log(patch.status, JSON.stringify(patch.body));
  expect(patch.status).toBe(404);
  expect(patch.body.error.code).toBe('NOT_FOUND');
  // X is still unread in workspace 1
  const again = await api(gv1.page, 'GET', `/api/temple-prayers?q=${encodeURIComponent(text)}`);
  expect(again.items.find((r: any) => r.id === id).read).toBe(false);
});
