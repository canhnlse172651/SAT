import { expect, test } from '@playwright/test';
import { call, city, closeOpened, evidence, inviteBox, openCity, pageCid, recordStream, recorded, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.5] TC-038 an invitation not answered in 30 s expires: both boxes close, A sees "Lời mời đã hết hạn.", a late accept is refused', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await recordStream(b!.page);
  await openCity(a!.page);
  await openCity(b!.page);
  const bCid = await pageCid(b!.page);
  await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
  await expect(inviteBox(b!.page)).toBeVisible();
  const inviteId = (await recorded(b!.page)).find((e) => e.type === 'invite').inviteId;
  // 1. 31 s without an answer
  await b!.page.waitForTimeout(31_000);
  await expect(inviteBox(b!.page)).toHaveCount(0);
  await expect(a!.page.getByText('Đang chờ Lê Bích đồng ý…')).toHaveCount(0);
  await expect(a!.page.getByText('Lời mời đã hết hạn.')).toBeVisible();
  await evidence(a!.page, 'TC-038', 1);
  // 2. a late accept through the API
  const r = await call(b!.page, 'POST', `/api/city/invites/${inviteId}/accept`, { cid: bCid });
  expect(r.status).toBeGreaterThanOrEqual(400);
  await a!.page.waitForTimeout(1000);
  expect((await state(a!.page)).chat).toBeNull();
  expect((await state(b!.page)).chat).toBeNull();
});
