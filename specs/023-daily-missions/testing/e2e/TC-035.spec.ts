import { expect, test } from '@playwright/test';
import { DESKTOP, claim, closeOpened, evidence, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-6.2] TC-035 every row: icon + tier, name + §7 description, bar + "{a}/{b}", "+{x} xu", exactly one state in words', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [0, 2, 1]);
  expect((await claim(page, 'hard')).status).toBe(200);
  await openMap(page);
  await openPanel(page);
  const expected = [
    { id: 'topic@nha-hang', tier: 'chủ đề', name: 'Hoàn thành chủ đề Nhà hàng', desc: 'Vào Nhà hàng và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.', count: '0/5', xu: '+50 xu', state: 'Đang làm', button: 'Đi tới' },
    { id: 'temple', tier: 'hoạt động', name: 'Cầu nguyện và cúng dường ở Chùa', desc: 'Vào Chùa, ngồi lên một bồ đoàn, gửi 1 lời cầu nguyện và cúng dường (số xu tùy bạn, ít nhất 10 xu).', count: '2/2', xu: '+40 xu', state: 'Hoàn thành', button: 'Nhận thưởng' },
    { id: 'run-1', tier: 'trò chơi', name: 'Chơi 1 lượt Chạy cùng chibi', desc: 'Chơi hết 1 lượt Chạy cùng chibi (3D hoặc Chế độ đơn giản) và trả lời ít nhất 1 câu hỏi.', count: '1/1', xu: '+30 xu', state: 'Đã nhận', button: null },
  ];
  for (const e of expected) {
    const r = row(page, e.id);
    await expect(r.locator('.mission-row__icon')).toBeVisible();
    expect((await r.locator('.mission-row__tier').innerText()).trim().toLowerCase()).toBe(e.tier);
    await expect(r.locator('.mission-row__name')).toHaveText(e.name);
    await expect(r.locator('.mission-row__desc')).toHaveText(e.desc);
    await expect(r.locator('.mission-row__bar')).toBeVisible();
    await expect(r.locator('.mission-row__count')).toHaveText(e.count);
    await expect(r.locator('.mission-row__xu')).toHaveText(e.xu);
    await expect(r.locator('.mission-row__state')).toHaveCount(1);
    await expect(r.locator('.mission-row__state')).toHaveText(e.state);
    const buttons = (await r.getByRole('button').allInnerTexts()).map((s) => s.trim());
    expect(buttons).toEqual(e.button ? [e.button] : []);
  }
  await evidence(page, 'TC-035', 1);
});
