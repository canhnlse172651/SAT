import { expect, test } from '@playwright/test';
import { channelIcon, channelInput, city, closeOpened, evidence, openCity, sendButton } from './helpers';

test.afterEach(closeOpened);

const RULES = [
  'Hãy lịch sự và tôn trọng mọi người. Không dùng lời lẽ thô tục, xúc phạm hay quấy rối.',
  'Không chia sẻ thông tin cá nhân như số điện thoại, địa chỉ, mật khẩu hay tài khoản mạng xã hội.',
  'Tin nhắn Kênh chung được mọi học viên trong thành phố đọc và được giữ 24 giờ. Trò chuyện riêng không được lưu lại.',
  'Từ ngữ không phù hợp sẽ tự động được thay bằng ***.',
  'Bạn có thể chặn người làm phiền mình bất cứ lúc nào bằng nút "Chặn".',
];

test('[020:AC-8.1] TC-050 before "Tôi đã hiểu" the "Quy tắc trò chuyện" box shows the 5 rules verbatim; "Gửi" and "Trò chuyện" are off; "Quay lại" still leaves S26', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(b!.page);
  await openCity(a!.page, { keepRules: true });
  const box = a!.page.getByRole('dialog', { name: 'Quy tắc trò chuyện' });
  await expect(box).toBeVisible();
  expect(await box.locator('li').allInnerTexts()).toEqual(RULES);
  await expect(box.getByRole('button', { name: 'Tôi đã hiểu' })).toBeVisible();
  // 2. try to send and to invite
  await channelIcon(a!.page).click();
  await channelInput(a!.page).fill('Xin chào');
  await expect(sendButton(a!.page)).toBeDisabled();
  await channelInput(a!.page).press('Enter');
  await a!.page.waitForTimeout(800);
  expect((await a!.page.locator('#city-tabpanel-channel li.city-message').count())).toBe(0);
  const chat = a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' });
  if (await chat.count()) await expect(chat).toBeDisabled();
  await a!.page.locator('button.city-online').click();
  await expect(a!.page.getByRole('dialog', { name: 'Người chơi online' }).getByRole('button', { name: 'Trò chuyện', exact: true })).toBeDisabled();
  await evidence(a!.page, 'TC-050', 1);
  await a!.page.keyboard.press('Escape');
  // 3. "Quay lại"
  await a!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect(a!.page).not.toHaveURL(/\/giai-tri$/, { timeout: 10_000 });
});
