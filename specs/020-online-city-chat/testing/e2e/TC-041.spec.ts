import { expect, test } from '@playwright/test';
import { api, call, city, closeOpened, evidence, inviteBox, onlineButton, openCity, pageCid, rawClose, rawJoin, rawMove, row } from './helpers';

test.afterEach(closeOpened);

// The UI never offers "Trò chuyện" for a busy, gone or far HV, so the refusals are reached the way a slow network
// reaches them: A's request is held 1,5 s while the other side changes; plus the raw API answers.
test('[020:AC-6.8] TC-041 invitations to a busy, gone or far HV are refused (CITY_BUSY / CITY_LEFT / CITY_TOO_FAR) and A sees the matching line', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b, c, d, e] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường', 'Đỗ Dũng', 'Vũ Em']);
  await openCity(a!.page);
  const B = { hv: b!, cid: await rawJoin(b!) };
  const C = { hv: c!, cid: await rawJoin(c!) };
  const D = { hv: d!, cid: await rawJoin(d!) };
  const E = { hv: e!, cid: await rawJoin(e!) };
  const aCid = await pageCid(a!.page);
  await a!.page.route('**/api/city/invites', async (r) => {
    await new Promise((res) => setTimeout(res, 1500));
    await r.continue();
  });
  const tryInvite = async (id: string, meanwhile: () => Promise<unknown>, line: string, code: string) => {
    await onlineButton(a!.page).click();
    const wait = a!.page.waitForResponse((r) => r.url().endsWith('/api/city/invites'));
    await row(a!.page, id).getByRole('button', { name: 'Trò chuyện', exact: true }).click();
    await meanwhile();
    const res = await wait;
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect((await res.json()).error.code).toBe(code);
    await expect(a!.page.getByText(line)).toBeVisible();
    await expect(a!.page.getByText(/^Đang chờ .* đồng ý…$/)).toHaveCount(0);
  };
  // 1. B busy (E invites B meanwhile)
  await tryInvite(b!.id, () => api(e!.page, 'POST', '/api/city/invites', { cid: E.cid, to: b!.id }), 'Lê Bích đang bận. Hãy thử lại sau.', 'CITY_BUSY');
  await evidence(a!.page, 'TC-041', 1);
  // 2. C left the city meanwhile
  await tryInvite(c!.id, async () => {
    await rawClose(c!.page);
    await api(c!.page, 'POST', '/api/city/leave', { cid: C.cid });
  }, 'Phạm Cường đã rời thành phố.', 'CITY_LEFT');
  await evidence(a!.page, 'TC-041', 2);
  // 3. D walked far meanwhile (A in 3D)
  await tryInvite(d!.id, () => rawMove(D, { x: -5.6, z: -7.2 }), 'Hãy đến gần Đỗ Dũng hơn để trò chuyện.', 'CITY_TOO_FAR');
  await evidence(a!.page, 'TC-041', 3);
  await a!.page.unroute('**/api/city/invites');
  // the raw API: the same three answers, no invitation sent
  await a!.page.waitForTimeout(8000);
  for (const [to, code] of [[b!.id, 'CITY_BUSY'], [c!.id, 'CITY_LEFT'], [d!.id, 'CITY_TOO_FAR']] as const) {
    const r = await call(a!.page, 'POST', '/api/city/invites', { cid: aCid, to });
    expect(r.body?.error?.code, to).toBe(code);
  }
  await expect(inviteBox(d!.page)).toHaveCount(0);
  void B;
});
