import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, openMap, playStory, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] [022:AC-11.13] [022:AC-19.9] [022:AC-27.6] TC-215 Sân bay: airport hall, 4 stages, the chibi stays at the last counter', async ({ browser }) => {
  test.setTimeout(480_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. On S26 tap "Sân bay".
  await openMap(page);
  const item = page.getByRole('button', { name: /^Sân bay Hôm nay/ });
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('san-bay')}$`), { timeout: 45_000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Sân bay · 机场 jīchǎng' })).toBeVisible();
  await expect(page.getByText('Chặng 1/4', { exact: true })).toBeVisible();
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  // (值机 check-in with scale, 货币兑换 exchange with rate board, 电话卡 SIM counter, 3 边防检查 booths, departures board,
  //  benches; two planes parked at the gates behind glass, standing still: picture)
  await evidence(page, 'TC-215', 1);
  // 2. Learn the 4 stages; `at` after each interlude.
  const seen = await playStory(page, 'TC-215', 4);
  expect(seen.heads.map((h) => h.split(' · ')[1])).toEqual([
    'Làm thủ tục bay 办登机手续 bàn dēngjī shǒuxù',
    'Đổi tiền 换钱 huàn qián',
    'Mua thẻ SIM 买电话卡 mǎi diànhuàkǎ',
    'Qua cửa xuất cảnh 出境检查 chūjìng jiǎnchá',
  ]);
  expect(seen.talk).toEqual([
    'Nói chuyện với Nhân viên sân bay',
    'Nói chuyện với Nhân viên đổi tiền',
    'Nói chuyện với Nhân viên bán thẻ SIM',
    'Nói chuyện với Nhân viên xuất cảnh',
  ]);
  expect(seen.end).toEqual(['checkin', 'exchange', 'sim']);
  expect(seen.history[1]).toContain('我想把人民币换成越南盾。');
  expect(seen.history[3]).toContain('祝您一路平安！');
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await expect(page.getByText('Bạn đã hoàn thành câu chuyện Sân bay!', { exact: true })).toBeVisible();
  await evidence(page, 'TC-215', 2);
  // 3. Back to the map.
  await page.getByRole('button', { name: 'Về bản đồ' }).click();
  await expect(page.getByRole('button', { name: /^Sân bay Hôm nay/ })).toContainText('Hôm nay 4/4');
  await expect(page.getByRole('button', { name: /^Ga tàu Hôm nay/ })).toContainText('Hôm nay 0/3');
});
