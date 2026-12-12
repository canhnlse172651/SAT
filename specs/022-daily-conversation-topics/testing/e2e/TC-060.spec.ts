/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, historyText, newHv, playAll, setOption, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

// §7 "Kịch bản tham chiếu Nhà hàng · Gọi món" (verbatim)
const LINES = [
  ['欢迎光临！请问几位？', 'Huānyíng guānglín! Qǐngwèn jǐ wèi?', 'Chào mừng quý khách! Xin hỏi đi mấy người ạ?'],
  ['两位。', 'Liǎng wèi.', 'Hai người.'],
  ['这边请。这是菜单，您想吃点儿什么？', 'Zhèbiān qǐng. Zhè shì càidān, nín xiǎng chī diǎnr shénme?', 'Mời đi lối này. Đây là thực đơn, anh/chị muốn ăn gì ạ?'],
  ['我要一碗牛肉面。', 'Wǒ yào yì wǎn niúròumiàn.', 'Cho tôi một bát mì bò.'],
  ['好的。还要别的吗？', 'Hǎo de. Hái yào biéde ma?', 'Vâng. Anh/chị gọi thêm gì nữa không ạ?'],
  ['再要一盘饺子。', 'Zài yào yì pán jiǎozi.', 'Gọi thêm một đĩa sủi cảo.'],
  ['喝点儿什么？我们有茶和果汁。', 'Hē diǎnr shénme? Wǒmen yǒu chá hé guǒzhī.', 'Anh/chị uống gì ạ? Quán có trà và nước ép.'],
  ['一杯果汁，谢谢。', 'Yì bēi guǒzhī, xièxie.', 'Một cốc nước ép, cảm ơn.'],
  ['好的，一碗牛肉面、一盘饺子、一杯果汁。请等一下。', 'Hǎo de, yì wǎn niúròumiàn, yì pán jiǎozi, yì bēi guǒzhī. Qǐng děng yíxià.', 'Vâng, một bát mì bò, một đĩa sủi cảo, một cốc nước ép. Xin chờ một chút.'],
  ['对，谢谢！', 'Duì, xièxie!', 'Đúng rồi, cảm ơn!'],
  ['不客气，菜马上就来。', 'Bú kèqi, cài mǎshàng jiù lái.', 'Không có gì, món ăn có ngay ạ.'],
];
const WRONG: Record<string, string> = {
  '两个菜。': 'Phục vụ hỏi 几位 — có mấy người, không hỏi gọi mấy món. Hãy trả lời số người.',
  '二位。': 'Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二.',
  '我要一杯牛肉面。': '杯 là lượng từ cho đồ uống đựng trong cốc. Mì đựng trong bát nên dùng lượng từ khác.',
  '我不吃饭。': 'Bạn vào nhà hàng để ăn và phục vụ đang hỏi bạn muốn ăn gì. Hãy gọi một món.',
  '是，我要。': 'Câu này chưa nói bạn muốn gọi thêm món gì nên phục vụ không biết mang gì ra. Hãy nói tên món.',
  '再见！': 'Bạn mới gọi món, chưa ăn và chưa thanh toán — chưa phải lúc chào tạm biệt.',
  '我要一杯咖啡。': 'Phục vụ vừa nói quán có trà và nước ép — không có cà phê. Hãy chọn một đồ uống trong số đó.',
  '给我果汁！': 'Câu này cộc lốc như ra lệnh, thiếu lịch sự với người phục vụ. Hãy nói số lượng và cảm ơn.',
  '不客气。': '不客气 dùng để đáp lại lời cảm ơn. Phục vụ đang nhắc lại các món — hãy xác nhận và cảm ơn.',
  '我没有要果汁。': 'Ở lượt trước bạn đã gọi một cốc nước ép, nên phục vụ nhắc lại đúng món.',
};
const WORDS = ['欢迎光临 huānyíng guānglín chào mừng quý khách', '位 wèi vị, người (lượng từ lịch sự chỉ người)', '菜单 càidān thực đơn', '碗 wǎn bát (lượng từ: một bát)', '盘 pán đĩa (lượng từ: một đĩa)', '饺子 jiǎozi sủi cảo', '牛肉面 niúròumiàn mì bò', '果汁 guǒzhī nước ép hoa quả', '别的 biéde cái khác, món khác', '马上 mǎshàng ngay, lập tức'];
const CONTEXT = 'Bạn và một người bạn vào một nhà hàng mì vào buổi trưa. Phục vụ ra đón ở cửa.';

test('[022:AC-11.5] [022:AC-11.6] TC-060 TC-061 Nhà hàng stage 1 is the reference script verbatim (pinyin, lines, wrong replies + hints, 10 words)', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await setOption(page, 'Nghĩa', true);
  await setOption(page, 'Pinyin', true);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const problems: string[] = [];
  let lastTurn = -1;
  for (let i = 0; i < 300; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== 1) break;
    if (await page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\// }).isVisible().catch(() => false)) break;
    if ((await page.locator('.conv-option[data-state="open"]').count()) === 3 && st.turn !== lastTurn) {
      lastTurn = st.turn;
      if (await page.locator('.conv-prompt').isVisible().catch(() => false)) problems.push(`turn ${st.turn}: a prompt`);
      for (let k = 0; k < 2; k++) {
        const w = page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first();
        const han = (await w.locator('.conv-option__han').innerText()).trim();
        await w.click();
        const hint = (await page.locator('.conv-hint .conv-hint__text').innerText()).trim();
        if (WRONG[han] !== hint) problems.push(`wrong ${han}: hint "${hint}"`);
        delete WRONG[han];
      }
      await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
    }
    await page.waitForTimeout(150);
  }
  expect(Object.keys(WRONG), 'every wrong reply of §7 was offered').toEqual([]);
  await historyText(page);
  await evidence(page, 'TC-060', 1);
  const ctx = (await page.locator('.story-history__context').first().innerText()).replace(/\s+/g, ' ').trim();
  expect(ctx).toContain(CONTEXT);
  const lines = page.locator('.story-history__line');
  const n = await lines.count();
  const got: string[][] = [];
  for (let i = 0; i < n; i++) {
    const l = lines.nth(i);
    got.push([
      (await l.locator('.story-line__han').innerText()).trim(),
      (await l.locator('.story-line__py').innerText()).trim(),
      (await l.locator('.story-line__vi').innerText()).trim(),
    ]);
  }
  // TC-060: lines 1, 4, 9, 11
  expect(got[0]?.[1]).toBe('Huānyíng guānglín! Qǐngwèn jǐ wèi?');
  expect(got[3]?.[1]).toBe('Wǒ yào yì wǎn niúròumiàn.');
  expect(got[8]?.[1]).toMatch(/Qǐng děng yíxià\.$/);
  expect(got[10]?.[1]).toBe('Bú kèqi, cài mǎshàng jiù lái.');
  // TC-061: the 11 lines verbatim
  expect(got).toEqual(LINES);
  expect(problems).toEqual([]);
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  // the rest of the story, then "Chặng 1" of "Từ mới"
  await playAll(page);
  const part = page.locator('.story-review .story-review__part').filter({ has: page.locator('.conv-review__words') }).first();
  await expect(part.locator('.story-review__h')).toHaveText(/^Chặng 1 · /);
  const words = (await part.locator('.conv-review__words li').evaluateAll((els) =>
    els.map((e) => ['.conv-review__han', '.conv-review__py', '.conv-review__vi'].map((c) => e.querySelector(c)?.textContent?.trim()).join(' ')),
  ));
  expect(words).toEqual(WORDS);
  await evidence(page, 'TC-061', 1);
});
