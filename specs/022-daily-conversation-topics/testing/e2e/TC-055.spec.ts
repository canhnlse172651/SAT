/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, api, closeOpened, evidence, openMap3d, seedHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

// §7 "Chủ đề và tình huống": name, Chinese name, short description, number of stages
const T = [
  ['conv1', 'nha-hang', 'Nhà hàng', '餐厅 cāntīng', 'Vào quán, gọi món, đổi món, trò chuyện với đầu bếp, thanh toán và ra về.', 5],
  ['conv2', 'khach-san', 'Khách sạn', '酒店 jiǔdiàn', 'Nhận phòng, báo phòng có vấn đề và trả phòng.', 5],
  ['conv3', 'sieu-thi-cho', 'Siêu thị & chợ', '超市和市场 chāoshì hé shìchǎng', 'Tìm hàng, hỏi giá, mặc cả và thanh toán.', 3],
  ['conv4', 'tra-sua-ca-phe', 'Trà sữa & cà phê', '奶茶店和咖啡馆 nǎichádiàn hé kāfēiguǎn', 'Gọi đồ uống theo ý mình: cỡ, đường, đá, mang đi.', 3],
  ['conv5', 'di-lai', 'Đi lại & hỏi đường', '出行和问路 chūxíng hé wèn lù', 'Hỏi đường, đi taxi và đi tàu điện ngầm.', 3],
  ['conv6', 'benh-vien', 'Bệnh viện & nhà thuốc', '医院和药店 yīyuàn hé yàodiàn', 'Đặt lịch khám, tả triệu chứng và mua thuốc.', 3],
  ['conv7', 'ngan-hang-buu-dien', 'Ngân hàng & bưu điện', '银行和邮局 yínháng hé yóujú', 'Đổi tiền, làm thẻ ngân hàng và gửi bưu kiện.', 3],
  ['station', 'ga-tau-san-bay', 'Ga tàu', '火车站 huǒchēzhàn', 'Mua vé tàu, hỏi khi tàu bị trễ và lên tàu tìm chỗ.', 3],
  ['airport', 'san-bay', 'Sân bay', '机场 jīchǎng', 'Làm thủ tục bay, đổi tiền, mua thẻ SIM và qua cửa xuất cảnh.', 4],
] as const;

test('[022:AC-11.1] TC-055 exactly 9 topics with the §7 names, Chinese names, descriptions and stage counts', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  const topicItems = await page.locator('.village-label--topic').evaluateAll((els) => els.map((e) => e.getAttribute('data-item')));
  expect(topicItems.sort()).toEqual(T.map((t) => t[0]).sort());
  for (const [id, , name, , desc] of T) {
    const label = await page.locator(`.village-label[data-item="${id}"]`).getAttribute('aria-label');
    expect(label, id).toContain(name);
    const d = id === 'station' || id === 'airport' ? `Chủ đề ${name}: ${desc.charAt(0).toLowerCase()}${desc.slice(1)}` : desc;
    expect(label, id).toContain(d);
  }
  await evidence(page, 'TC-055', 'map');
  for (const [, topic, name, han, , n] of T) {
    await page.goto(topic === 'nha-hang' ? '/giai-tri/nha-hang' : TOPIC(topic));
    await expect(page.getByRole('heading', { level: 1 }), topic).toHaveText(`${name} · ${han}`);
    await waitPhase(page, ['await', 'finished', 'review']);
    await expect(page.locator('.story-bar .conv-bar__turn'), topic).toHaveText(new RegExp(`^Chặng \\d/${n}$`));
  }
  const all = await api(page, 'GET', '/api/conversation/stories');
  console.log('[TC-055]', JSON.stringify(all));
  const text = JSON.stringify(all);
  for (const [, topic] of T) expect(text, topic).toContain(topic);
});
