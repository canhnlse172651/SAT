import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, notice, preset, simpleRunUi } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-12.1] TC-058 a simple run with 1 answer, "Kết thúc lượt": on S23 ≤ 3 s "Hoàn thành nhiệm vụ "Chơi 1 lượt Chạy cùng chibi"! Mở Nhiệm vụ trên bản đồ để nhận +30 xu."', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
  await simpleRunUi(page, 1);
  const t0 = Date.now();
  await expect(notice(page)).toHaveText('Hoàn thành nhiệm vụ "Chơi 1 lượt Chạy cùng chibi"! Mở Nhiệm vụ trên bản đồ để nhận +30 xu.', { timeout: 3000 });
  console.log('notice after', Date.now() - t0, 'ms');
  await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\/luot-choi/);
  await expect(page.getByText('Kết thúc lượt').first()).toBeVisible();
  await evidence(page, 'TC-058', 1);
});
