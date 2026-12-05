import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, mcBubble, newHv, openS25, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

// spec §7 "Thể lệ (8 bước, nguyên văn — AC-2.1)"
export const RULES: [string, string][] = [
  ['Chào mừng', 'Chào mừng bạn đến với AI là triệu phú! Bạn sẽ trả lời 20 câu hỏi về từ vựng tiếng Trung của cấp HSK bạn chọn.'],
  ['Đặt cược', 'Trước khi chơi, bạn đặt cược từ 10 xu đến toàn bộ số xu bạn có. Xu cược bị trừ ngay khi bạn xác nhận và không được hoàn lại.'],
  ['Câu hỏi', 'Mỗi câu có 4 đáp án A, B, C, D và chỉ có 1 đáp án đúng. Chọn một đáp án là chốt câu trả lời, không đổi được.'],
  ['Thời gian', 'Bạn có 30 giây cho mỗi câu. Hết giờ mà chưa chọn đáp án thì câu đó tính là sai.'],
  ['Khi nào thua', 'Bạn được sai tối đa 2 câu. Sai câu thứ 3 là thua ngay và mất toàn bộ xu đã cược.'],
  ['Khi nào thắng', 'Trả lời hết 20 câu với ít nhất 18 câu đúng là thắng: bạn nhận gấp 3 lần số xu cược.'],
  ['Trợ giúp', 'Bấm "Trợ giúp" để xem các trợ giúp. Mỗi lượt bạn được dùng 50:50 một lần (bỏ đi 2 đáp án sai) và Bỏ qua câu hỏi một lần (câu đó không tính đúng, không tính sai và không có câu thay thế, nên bạn vẫn cần ít nhất 18 câu đúng để thắng). Đồng hồ vẫn chạy.'],
  ['Rời trò chơi', 'Nếu bạn rời đi giữa chừng, đồng hồ của câu đang hỏi vẫn chạy. Quay lại trong vòng 60 phút kể từ thao tác cuối của bạn để chơi tiếp. Chọn "Dừng chơi" hoặc để quá 60 phút không thao tác là thua và mất xu cược.'],
];

test('[018:AC-2.1] TC-010 Mỗi bước thể lệ: tiêu đề + nội dung nguyên văn, "Bước {i}/8", "Tiếp", "Thoát", MC nói tiêu đề', async () => {
  const { page } = await newHv();
  await openS25(page);
  for (let i = 0; i < 8; i++) {
    const [title, body] = RULES[i]!;
    await expect(stepChip(page)).toHaveText(`Thể lệ · Bước ${i + 1}/8`, { timeout: 20_000 });
    const panel = page.locator('.quiz-rules');
    await expect(panel.getByRole('heading', { level: 2 })).toHaveText(title);
    await expect(panel.locator('.quiz-rules__text')).toHaveText(body);
    await expect(panel.getByRole('heading')).toHaveCount(1);
    await expect(btn(page, 'Tiếp')).toBeVisible();
    await expect(btn(page, 'Thoát')).toBeVisible();
    await expect(mcBubble(page)).toHaveText(title);
    if (i === 0 || i === 7) await evidence(page, 'TC-010', i + 1);
    if (i < 7) await btn(page, 'Tiếp').click();
  }
});
