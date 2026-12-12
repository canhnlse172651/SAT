import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, newHv, notice, openTopic, playStage, preset, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-12.2] TC-060 the 3rd mission done on S31: "… Bạn đã xong cả 3 nhiệm vụ hôm nay — mở Nhiệm vụ trên bản đồ để nhận thưởng."', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [4, 2, 1]);
  // the other two missions were done earlier in the day (not in the last 30 s): the server clock moves on 1 min
  await api(page, 'POST', '/api/dev/clock', { advanceMs: 60_000 });
  // stages 1 – 4 of today's Nhà hàng run learnt; stage 5 is the one not learnt today
  await stagesViaApi(page, null, 4);
  await openTopic(page, 'nha-hang');
  await playStage(page);
  await expect(notice(page)).toHaveText('Hoàn thành nhiệm vụ "Hoàn thành chủ đề Nhà hàng"! Bạn đã xong cả 3 nhiệm vụ hôm nay — mở Nhiệm vụ trên bản đồ để nhận thưởng.', { timeout: 3000 });
  await evidence(page, 'TC-060', 1);
  await api(page, 'DELETE', '/api/dev/clock');
});
