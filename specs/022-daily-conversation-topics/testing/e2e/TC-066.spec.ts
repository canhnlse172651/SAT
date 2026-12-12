import { expect, test } from '@playwright/test';
import { DESKTOP, api, call, closeOpened, gvPage, newHv, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-12.4] TC-066 a deleted HV cannot sign in and the progress is no longer reachable', async ({ browser }) => {
  test.setTimeout(120_000);
  const hv = await newHv(browser, { viewport: DESKTOP });
  await api(hv.page, 'POST', '/api/conversation/progress/khach-san-1', { mistakes: 0 });
  await stagesViaApi(hv.page, 'khach-san', 2);
  const gv = await gvPage(browser);
  const del = await call(gv.page, 'DELETE', `/api/students/${hv.id}`);
  console.log('[TC-066] delete', del.status, JSON.stringify(del.body));
  expect(del.status).toBeLessThan(300);
  expect((await call(hv.page, 'GET', '/api/conversation/story?topic=khach-san')).status).toBe(401);
  const again = await call(hv.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id });
  console.log('[TC-066] sign in again', again.status);
  expect(again.status).toBeGreaterThanOrEqual(400);
  expect((await call(hv.page, 'GET', '/api/conversation/progress')).status).toBe(401);
});
