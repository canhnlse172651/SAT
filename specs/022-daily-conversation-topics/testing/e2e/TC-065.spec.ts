/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, api, call, closeOpened, evidence, gvPage, newHv, openMap3d, stagesViaApi, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-12.3] TC-065 lock then unlock: the progress is untouched', async ({ browser }) => {
  test.setTimeout(180_000);
  const hv = await newHv(browser, { viewport: DESKTOP });
  await api(hv.page, 'POST', '/api/conversation/progress/khach-san-1', { mistakes: 0 });
  await stagesViaApi(hv.page, 'khach-san', 2);
  const gv = await gvPage(browser);
  // 1 – 2. the GV locks and unlocks the student on T11
  await gv.page.goto('/gv/hoc-vien');
  await api(gv.page, 'POST', `/api/students/${hv.id}/lock`);
  expect((await call(hv.page, 'GET', '/api/conversation/progress')).status, 'locked: signed out').toBe(401);
  await api(gv.page, 'POST', `/api/students/${hv.id}/unlock`);
  // 3. the HV signs in again
  await api(hv.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id }, 201);
  await openMap3d(hv.page);
  await expect(hv.page.locator('.village-label[data-item="conv2"] .village-label__count')).toHaveText('Hôm nay 2/5');
  await evidence(hv.page, 'TC-065', 1);
  await hv.page.goto(TOPIC('khach-san'));
  await waitPhase(hv.page, ['await']);
  await expect(hv.page.getByText('Tiếp tục từ chặng 3/5: Báo phòng có vấn đề')).toBeVisible();
  const p = await api(hv.page, 'GET', '/api/conversation/progress');
  const items = Array.isArray(p) ? p : (p.situations ?? p.items ?? []);
  const k1 = items.find((x: any) => (x.id ?? x.situationId) === 'khach-san-1');
  console.log('[TC-065]', JSON.stringify(p));
  expect(k1).toBeTruthy();
  await evidence(hv.page, 'TC-065', 2);
});
