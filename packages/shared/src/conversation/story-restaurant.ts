/**
 * 022 V26-55 — the restaurant story of S31 (spec §7 "Câu chuyện Nhà hàng", "Đoạn nối"): one lunch at a noodle restaurant,
 * the same two people and dishes all along. Stage 1 is the reference script of §7 word for word (AC-11.6); stages 2, 4,
 * 5 are rewritten from the former situations 1.2 / 1.3 so the story flows; stage 3 (the chef) is new. Interlude lines
 * and the contexts of stages 2 – 5 are the proposals of §7. Everything except stage 1 waits for the Chinese teacher's
 * review and the owner's approval (NFR-4). Pure literals: only the S31 chunk imports them.
 */
import { other, wrong, you, zh } from './script-kit.js';
import type { StoryLine, StoryScript } from './story.js';

const line = (role: StoryLine['role'], hanzi: string, pinyin: string, meaning: string) => ({
  line: { role, hanzi, pinyin, meaning },
});

export const RESTAURANT_STORY_SCRIPT: StoryScript = {
  stages: [
    // 1 · Vào quán và gọi món — the reference script of §7, verbatim (AC-11.6)
    {
      context: 'Bạn và một người bạn vào một nhà hàng mì vào buổi trưa. Phục vụ ra đón ở cửa.',
      lines: [
        other(
          '欢迎光临！请问几位？',
          'Huānyíng guānglín! Qǐngwèn jǐ wèi?',
          'Chào mừng quý khách! Xin hỏi đi mấy người ạ?',
        ),
        you(
          zh('两位。', 'Liǎng wèi.', 'Hai người.'),
          wrong(
            'meaning',
            '两个菜。',
            'Liǎng gè cài.',
            'Hai món.',
            'Phục vụ hỏi 几位 — có mấy người, không hỏi gọi mấy món. Hãy trả lời số người.',
          ),
          wrong(
            'grammar',
            '二位。',
            'Èr wèi.',
            'Hai người.',
            'Trước lượng từ (位, 个, 杯…) số 2 nói là 两, không nói 二.',
          ),
        ),
        other(
          '这边请。这是菜单，您想吃点儿什么？',
          'Zhèbiān qǐng. Zhè shì càidān, nín xiǎng chī diǎnr shénme?',
          'Mời đi lối này. Đây là thực đơn, anh/chị muốn ăn gì ạ?',
        ),
        you(
          zh('我要一碗牛肉面。', 'Wǒ yào yì wǎn niúròumiàn.', 'Cho tôi một bát mì bò.'),
          wrong(
            'grammar',
            '我要一杯牛肉面。',
            'Wǒ yào yì bēi niúròumiàn.',
            'Cho tôi một cốc mì bò.',
            '杯 là lượng từ cho đồ uống đựng trong cốc. Mì đựng trong bát nên dùng lượng từ khác.',
          ),
          wrong(
            'context',
            '我不吃饭。',
            'Wǒ bù chī fàn.',
            'Tôi không ăn cơm.',
            'Bạn vào nhà hàng để ăn và phục vụ đang hỏi bạn muốn ăn gì. Hãy gọi một món.',
          ),
        ),
        other(
          '好的。还要别的吗？',
          'Hǎo de. Hái yào biéde ma?',
          'Vâng. Anh/chị gọi thêm gì nữa không ạ?',
        ),
        you(
          zh('再要一盘饺子。', 'Zài yào yì pán jiǎozi.', 'Gọi thêm một đĩa sủi cảo.'),
          wrong(
            'meaning',
            '是，我要。',
            'Shì, wǒ yào.',
            'Vâng, tôi muốn.',
            'Câu này chưa nói bạn muốn gọi thêm món gì nên phục vụ không biết mang gì ra. Hãy nói tên món.',
          ),
          wrong(
            'context',
            '再见！',
            'Zàijiàn!',
            'Tạm biệt!',
            'Bạn mới gọi món, chưa ăn và chưa thanh toán — chưa phải lúc chào tạm biệt.',
          ),
        ),
        other(
          '喝点儿什么？我们有茶和果汁。',
          'Hē diǎnr shénme? Wǒmen yǒu chá hé guǒzhī.',
          'Anh/chị uống gì ạ? Quán có trà và nước ép.',
        ),
        you(
          zh('一杯果汁，谢谢。', 'Yì bēi guǒzhī, xièxie.', 'Một cốc nước ép, cảm ơn.'),
          wrong(
            'context',
            '我要一杯咖啡。',
            'Wǒ yào yì bēi kāfēi.',
            'Cho tôi một cốc cà phê.',
            'Phục vụ vừa nói quán có trà và nước ép — không có cà phê. Hãy chọn một đồ uống trong số đó.',
          ),
          wrong(
            'polite',
            '给我果汁！',
            'Gěi wǒ guǒzhī!',
            'Đưa nước ép cho tôi!',
            'Câu này cộc lốc như ra lệnh, thiếu lịch sự với người phục vụ. Hãy nói số lượng và cảm ơn.',
          ),
        ),
        other(
          '好的，一碗牛肉面、一盘饺子、一杯果汁。请等一下。',
          'Hǎo de, yì wǎn niúròumiàn, yì pán jiǎozi, yì bēi guǒzhī. Qǐng děng yíxià.',
          'Vâng, một bát mì bò, một đĩa sủi cảo, một cốc nước ép. Xin chờ một chút.',
        ),
        you(
          zh('对，谢谢！', 'Duì, xièxie!', 'Đúng rồi, cảm ơn!'),
          wrong(
            'context',
            '不客气。',
            'Bú kèqi.',
            'Không có gì.',
            '不客气 dùng để đáp lại lời cảm ơn. Phục vụ đang nhắc lại các món — hãy xác nhận và cảm ơn.',
          ),
          wrong(
            'meaning',
            '我没有要果汁。',
            'Wǒ méiyǒu yào guǒzhī.',
            'Tôi không gọi nước ép.',
            'Ở lượt trước bạn đã gọi một cốc nước ép, nên phục vụ nhắc lại đúng món.',
          ),
        ),
        other(
          '不客气，菜马上就来。',
          'Bú kèqi, cài mǎshàng jiù lái.',
          'Không có gì, món ăn có ngay ạ.',
        ),
      ],
      words: [
        zh('欢迎光临', 'huānyíng guānglín', 'chào mừng quý khách'),
        zh('位', 'wèi', 'vị, người (lượng từ lịch sự chỉ người)'),
        zh('菜单', 'càidān', 'thực đơn'),
        zh('碗', 'wǎn', 'bát (lượng từ: một bát)'),
        zh('盘', 'pán', 'đĩa (lượng từ: một đĩa)'),
        zh('饺子', 'jiǎozi', 'sủi cảo'),
        zh('牛肉面', 'niúròumiàn', 'mì bò'),
        zh('果汁', 'guǒzhī', 'nước ép hoa quả'),
        zh('别的', 'biéde', 'cái khác, món khác'),
        zh('马上', 'mǎshàng', 'ngay, lập tức'),
      ],
      // §7: after line 3 the waiter leads you and your friend to your table, then turn 2
      moves: [{ after: 2, move: 'leadToTable' }],
    },

    // 2 · Gọi thêm và đổi món — situation 1.2 rewritten for the same lunch (HSK 3)
    {
      context: 'Bạn nếm thử bát mì bò — cay quá! Phục vụ đang đứng gần quầy bếp.',
      lines: [
        you(
          zh('服务员，你好！', 'Fúwùyuán, nǐ hǎo!', 'Anh phục vụ ơi, chào anh!'),
          wrong(
            'context',
            '服务员，再见！',
            'Fúwùyuán, zàijiàn!',
            'Anh phục vụ ơi, tạm biệt!',
            'Bạn đang cần gọi phục vụ tới bàn, chưa phải lúc chào tạm biệt.',
          ),
          wrong(
            'polite',
            '喂，你过来！',
            'Wèi, nǐ guòlai!',
            'Này, lại đây!',
            'Gọi như vậy cộc lốc, thiếu lịch sự. Hãy gọi chức danh của người phục vụ kèm lời chào.',
          ),
          'Gọi phục vụ tới bàn.',
        ),
        other(
          '您好，有什么需要吗？',
          'Nín hǎo, yǒu shénme xūyào ma?',
          'Chào anh/chị, anh/chị cần gì ạ?',
        ),
        you(
          zh(
            '这碗牛肉面太辣了，可以换一个吗？',
            'Zhè wǎn niúròumiàn tài là le, kěyǐ huàn yí ge ma?',
            'Bát mì bò này cay quá, có thể đổi món khác không?',
          ),
          wrong(
            'meaning',
            '这碗牛肉面太好吃了。',
            'Zhè wǎn niúròumiàn tài hǎochī le.',
            'Bát mì bò này ngon quá.',
            'Câu này khen bát mì ngon, nhưng bạn muốn đổi vì nó quá cay.',
          ),
          wrong(
            'context',
            '我不要吃了，买单！',
            'Wǒ bú yào chī le, mǎidān!',
            'Tôi không ăn nữa, tính tiền!',
            'Bạn chưa muốn về, chỉ muốn đổi món cay sang món khác.',
          ),
        ),
        other(
          '不好意思。我们的西红柿鸡蛋面不辣，您看可以吗？',
          'Bù hǎoyìsi. Wǒmen de xīhóngshì jīdàn miàn bú là, nín kàn kěyǐ ma?',
          'Xin lỗi anh/chị. Mì cà chua trứng của quán không cay, anh/chị thấy được không?',
        ),
        you(
          zh('好，就要这个吧。', 'Hǎo, jiù yào zhège ba.', 'Được, lấy món đó nhé.'),
          wrong(
            'meaning',
            '好，我要一个鸡蛋。',
            'Hǎo, wǒ yào yí ge jīdàn.',
            'Được, cho tôi một quả trứng.',
            'Phục vụ gợi ý cả một món (mì cà chua trứng), không phải một quả trứng. Hãy đồng ý chọn món đó.',
          ),
          wrong(
            'context',
            '不，我还要辣的。',
            'Bù, wǒ hái yào là de.',
            'Không, tôi vẫn muốn món cay.',
            'Bạn vừa nói bát mì quá cay — chọn tiếp món cay là không hợp.',
          ),
        ),
        other(
          '好的，马上给您换。还要别的吗？',
          'Hǎo de, mǎshàng gěi nín huàn. Hái yào biéde ma?',
          'Vâng, đổi cho anh/chị ngay. Anh/chị cần gì thêm không ạ?',
        ),
        you(
          zh('再来一碗米饭。', 'Zài lái yì wǎn mǐfàn.', 'Cho thêm một bát cơm.'),
          wrong(
            'grammar',
            '再来一杯米饭。',
            'Zài lái yì bēi mǐfàn.',
            'Cho thêm một cốc cơm.',
            '杯 dùng cho đồ uống trong cốc. Cơm đựng trong bát nên dùng lượng từ khác.',
          ),
          wrong(
            'context',
            '我吃饱了。',
            'Wǒ chībǎo le.',
            'Tôi no rồi.',
            'Phục vụ hỏi bạn cần thêm gì, và bạn muốn gọi thêm cơm — nói đã no là không đúng ý.',
          ),
        ),
        you(
          zh(
            '还有，请给我一双筷子。',
            'Háiyǒu, qǐng gěi wǒ yì shuāng kuàizi.',
            'Còn nữa, làm ơn cho tôi một đôi đũa.',
          ),
          wrong(
            'grammar',
            '请给我一个筷子。',
            'Qǐng gěi wǒ yí ge kuàizi.',
            'Làm ơn cho tôi một cái đũa.',
            'Đũa đi theo đôi, lượng từ là 双, không dùng 个.',
          ),
          wrong(
            'meaning',
            '请给我一张纸。',
            'Qǐng gěi wǒ yì zhāng zhǐ.',
            'Làm ơn cho tôi một tờ giấy.',
            'Bạn cần đôi đũa để ăn, không phải tờ giấy.',
          ),
          'Xin thêm một đôi đũa.',
        ),
        other(
          '好的，一碗米饭，一双筷子，马上就来。',
          'Hǎo de, yì wǎn mǐfàn, yì shuāng kuàizi, mǎshàng jiù lái.',
          'Vâng, một bát cơm, một đôi đũa, có ngay ạ.',
        ),
        you(
          zh('麻烦你了，谢谢！', 'Máfan nǐ le, xièxie!', 'Làm phiền anh rồi, cảm ơn!'),
          wrong(
            'context',
            '没关系。',
            'Méi guānxi.',
            'Không sao.',
            '没关系 dùng để đáp lời xin lỗi. Phục vụ vừa giúp bạn — hãy cảm ơn.',
          ),
          wrong(
            'polite',
            '快点儿！',
            'Kuài diǎnr!',
            'Nhanh lên!',
            'Giục như ra lệnh là thiếu lịch sự sau khi phục vụ đã vui vẻ giúp bạn.',
          ),
        ),
      ],
      words: [
        zh('请慢用', 'qǐng màn yòng', 'mời dùng bữa (lời phục vụ khi mang món ra)'),
        zh('辣', 'là', 'cay'),
        zh('换', 'huàn', 'đổi'),
        zh('不好意思', 'bù hǎoyìsi', 'xin lỗi, ngại quá'),
        zh('西红柿', 'xīhóngshì', 'cà chua'),
        zh('鸡蛋', 'jīdàn', 'trứng gà'),
        zh('米饭', 'mǐfàn', 'cơm'),
        zh('双', 'shuāng', 'đôi (lượng từ)'),
        zh('筷子', 'kuàizi', 'đũa'),
        zh('麻烦', 'máfan', 'làm phiền'),
      ],
      // §7: you call the waiter (turn 1), then the waiter walks to your table
      moves: [{ after: 0, move: 'waiterToTable' }],
    },

    // 3 · Trò chuyện với đầu bếp — new (V26-55)
    {
      context:
        'Hai bạn đã ăn xong. Bát mì cà chua trứng rất ngon — hãy tới quầy bếp cảm ơn đầu bếp.',
      lines: [
        you(
          zh(
            '您好！您做的西红柿鸡蛋面很好吃。',
            'Nín hǎo! Nín zuò de xīhóngshì jīdàn miàn hěn hǎochī.',
            'Chào anh! Mì cà chua trứng anh nấu rất ngon.',
          ),
          wrong(
            'meaning',
            '您好！您做的面太辣了。',
            'Nín hǎo! Nín zuò de miàn tài là le.',
            'Chào anh! Mì anh nấu cay quá.',
            'Bát mì vừa đổi không cay và bạn muốn khen nó. Câu này lại chê mì cay.',
          ),
          wrong(
            'polite',
            '喂，你的面还可以。',
            'Wèi, nǐ de miàn hái kěyǐ.',
            'Này, mì của anh cũng tạm được.',
            'Gọi "喂" với người lạ và chê "cũng tạm" là thiếu lịch sự khi bạn muốn khen đầu bếp.',
          ),
          'Chào đầu bếp và khen bát mì vừa đổi.',
        ),
        other(
          '谢谢！您是第一次来我们店吗？',
          'Xièxie! Nín shì dì-yī cì lái wǒmen diàn ma?',
          'Cảm ơn! Anh/chị đến quán lần đầu à?',
        ),
        you(
          zh(
            '是，这是我第一次来。',
            'Shì, zhè shì wǒ dì-yī cì lái.',
            'Vâng, đây là lần đầu tôi đến.',
          ),
          wrong(
            'meaning',
            '是，我每天都来。',
            'Shì, wǒ měi tiān dōu lái.',
            'Vâng, ngày nào tôi cũng đến.',
            'Đầu bếp hỏi có phải lần đầu bạn tới quán không. Nói ngày nào cũng tới lại mâu thuẫn với "是".',
          ),
          wrong(
            'grammar',
            '是，我第一个来。',
            'Shì, wǒ dì-yī ge lái.',
            'Vâng, tôi là người đến đầu tiên.',
            'Nói "lần thứ nhất" dùng lượng từ 次; với 个 câu này thành "người đến đầu tiên".',
          ),
        ),
        other(
          '欢迎欢迎！您是哪国人？',
          'Huānyíng huānyíng! Nín shì nǎ guó rén?',
          'Hoan nghênh! Anh/chị là người nước nào?',
        ),
        you(
          zh('我是越南人。', 'Wǒ shì Yuènán rén.', 'Tôi là người Việt Nam.'),
          wrong(
            'meaning',
            '我是中国菜。',
            'Wǒ shì Zhōngguó cài.',
            'Tôi là món ăn Trung Quốc.',
            'Câu này nói bạn "là món ăn Trung Quốc". Đầu bếp hỏi bạn là người nước nào — hãy nói quốc tịch.',
          ),
          wrong(
            'grammar',
            '我是越南。',
            'Wǒ shì Yuènán.',
            'Tôi là Việt Nam.',
            'Nói quốc tịch cần thêm 人 sau tên nước, nếu không câu thành "tôi là Việt Nam".',
          ),
        ),
        other(
          '下次来，我给您做不辣的牛肉面！',
          'Xià cì lái, wǒ gěi nín zuò bú là de niúròumiàn!',
          'Lần sau đến, tôi sẽ nấu cho anh/chị mì bò không cay!',
        ),
        you(
          zh(
            '太好了，我下次一定再来！',
            'Tài hǎo le, wǒ xià cì yídìng zài lái!',
            'Tuyệt quá, lần sau tôi nhất định sẽ quay lại!',
          ),
          wrong(
            'context',
            '不用了，我不来了。',
            'Bú yòng le, wǒ bù lái le.',
            'Không cần đâu, tôi không đến nữa.',
            'Bạn vừa khen mì ngon và đầu bếp mời bạn quay lại — từ chối như vậy là không hợp.',
          ),
          wrong(
            'meaning',
            '太好了，我明天不来。',
            'Tài hǎo le, wǒ míngtiān bù lái.',
            'Tuyệt quá, mai tôi không đến.',
            'Đầu bếp mời bạn lần sau quay lại. Câu này lại nói ngày mai bạn sẽ không đến.',
          ),
        ),
        other(
          '谢谢！买单请去门口那边。',
          'Xièxie! Mǎidān qǐng qù ménkǒu nàbiān.',
          'Cảm ơn! Tính tiền thì mời ra phía cửa ra vào.',
        ),
      ],
      words: [
        zh('店', 'diàn', 'quán, cửa hàng'),
        zh('第一次', 'dì-yī cì', 'lần đầu tiên'),
        zh('越南', 'Yuènán', 'Việt Nam'),
        zh('下次', 'xià cì', 'lần sau'),
        zh('一定', 'yídìng', 'nhất định'),
        zh('买单', 'mǎidān', 'tính tiền'),
        zh('门口', 'ménkǒu', 'cửa ra vào'),
      ],
      moves: [],
    },

    // 4 · Thanh toán — situation 1.3 steps 1 – 4 rewritten (the cashier instead of the waiter)
    {
      context: 'Đã đến lúc tính tiền. Quầy thu ngân ở ngay cạnh cửa vào.',
      lines: [
        you(
          zh(
            '你好，我们要买单。',
            'Nǐ hǎo, wǒmen yào mǎidān.',
            'Chào chị, chúng tôi muốn tính tiền.',
          ),
          wrong(
            'context',
            '你好，我们要点菜。',
            'Nǐ hǎo, wǒmen yào diǎn cài.',
            'Chào chị, chúng tôi muốn gọi món.',
            'Hai bạn đã ăn xong, giờ cần tính tiền chứ không gọi món nữa.',
          ),
          wrong(
            'meaning',
            '你好，我们饿了。',
            'Nǐ hǎo, wǒmen è le.',
            'Chào chị, chúng tôi đói rồi.',
            'Hai bạn vừa ăn xong; câu này không cho thu ngân biết bạn muốn trả tiền.',
          ),
          'Nói với thu ngân là bạn muốn tính tiền.',
        ),
        other(
          '好的，一共一百二十八块。',
          'Hǎo de, yígòng yìbǎi èrshíbā kuài.',
          'Vâng, tổng cộng một trăm hai mươi tám tệ.',
        ),
        you(
          zh(
            '可以用手机付钱吗？',
            'Kěyǐ yòng shǒujī fù qián ma?',
            'Trả bằng điện thoại được không?',
          ),
          wrong(
            'meaning',
            '可以用手机打电话吗？',
            'Kěyǐ yòng shǒujī dǎ diànhuà ma?',
            'Dùng điện thoại gọi điện được không?',
            'Câu này hỏi gọi điện thoại, không phải hỏi trả tiền bằng điện thoại.',
          ),
          wrong(
            'polite',
            '太贵了，我不给钱。',
            'Tài guì le, wǒ bù gěi qián.',
            'Đắt quá, tôi không trả tiền.',
            'Ăn rồi thì phải trả tiền theo giá; câu này vừa vô lý vừa thiếu lịch sự.',
          ),
        ),
        other(
          '可以，请扫这个二维码。',
          'Kěyǐ, qǐng sǎo zhège èrwéimǎ.',
          'Được, mời quét mã QR này.',
        ),
        you(
          zh('好了，我付了。', 'Hǎo le, wǒ fù le.', 'Xong rồi, tôi trả rồi.'),
          wrong(
            'context',
            '我没有钱。',
            'Wǒ méiyǒu qián.',
            'Tôi không có tiền.',
            'Bạn vừa quét mã trả tiền xong — hãy báo cho thu ngân biết.',
          ),
          wrong(
            'meaning',
            '我付了两百。',
            'Wǒ fù le liǎng bǎi.',
            'Tôi trả hai trăm rồi.',
            'Tổng tiền là một trăm hai mươi tám tệ — đừng nói sai số tiền.',
          ),
        ),
        other('好的，谢谢您。', 'Hǎo de, xièxie nín.', 'Vâng, cảm ơn anh/chị.'),
        you(
          zh(
            '桌子上的饺子可以打包吗？',
            'Zhuōzi shang de jiǎozi kěyǐ dǎbāo ma?',
            'Chỗ sủi cảo trên bàn có thể gói mang về không?',
          ),
          wrong(
            'meaning',
            '桌子上的饺子可以再做吗？',
            'Zhuōzi shang de jiǎozi kěyǐ zài zuò ma?',
            'Chỗ sủi cảo trên bàn có thể làm lại không?',
            'Bạn muốn mang phần còn lại về, không phải nhờ làm lại món.',
          ),
          wrong(
            'meaning',
            '我要吃你的饺子。',
            'Wǒ yào chī nǐ de jiǎozi.',
            'Tôi muốn ăn sủi cảo của chị.',
            'Câu này nói muốn ăn sủi cảo của thu ngân — không đúng ý. Hãy hỏi gói phần còn lại mang về.',
          ),
          'Xin gói chỗ sủi cảo còn lại trên bàn mang về.',
        ),
        other(
          '可以，我请服务员给您打包。',
          'Kěyǐ, wǒ qǐng fúwùyuán gěi nín dǎbāo.',
          'Được, tôi sẽ nhờ phục vụ gói cho anh/chị.',
        ),
      ],
      words: [
        zh('一共', 'yígòng', 'tổng cộng'),
        zh('手机', 'shǒujī', 'điện thoại di động'),
        zh('付钱', 'fù qián', 'trả tiền'),
        zh('扫', 'sǎo', 'quét'),
        zh('二维码', 'èrwéimǎ', 'mã QR'),
        zh('打包', 'dǎbāo', 'gói mang về'),
      ],
      moves: [],
    },

    // 5 · Ra về — situation 1.3 step 5 rewritten (the waiter at the door with the box)
    {
      context: 'Phục vụ cầm hộp sủi cảo đợi bạn ở cửa.',
      lines: [
        other(
          '这是您的饺子。今天的菜好吃吗？',
          'Zhè shì nín de jiǎozi. Jīntiān de cài hǎochī ma?',
          'Đây là sủi cảo của anh/chị. Món hôm nay có ngon không ạ?',
        ),
        you(
          zh('很好吃，谢谢你！', 'Hěn hǎochī, xièxie nǐ!', 'Rất ngon, cảm ơn anh!'),
          wrong(
            'context',
            '不客气，很好吃。',
            'Bú kèqi, hěn hǎochī.',
            'Không có gì, rất ngon.',
            '不客气 dùng để đáp lời cảm ơn. Phục vụ đưa hộp sủi cảo và hỏi món có ngon không — hãy khen và cảm ơn.',
          ),
          wrong(
            'polite',
            '不好吃，太贵了。',
            'Bù hǎochī, tài guì le.',
            'Không ngon, đắt quá.',
            'Chê món dở và đắt ngay trước mặt phục vụ là thiếu lịch sự — mà bạn vừa khen mì ngon với đầu bếp.',
          ),
        ),
        other('不客气。您慢走！', 'Bú kèqi. Nín màn zǒu!', 'Không có gì. Anh/chị đi cẩn thận nhé!'),
        you(
          zh('谢谢，再见！', 'Xièxie, zàijiàn!', 'Cảm ơn, tạm biệt!'),
          wrong(
            'context',
            '欢迎光临！',
            'Huānyíng guānglín!',
            'Chào mừng quý khách!',
            'Đây là câu nhân viên nói khi đón khách vào. Bạn đang ra về — hãy cảm ơn và chào.',
          ),
          wrong(
            'meaning',
            '对不起！',
            'Duìbuqǐ!',
            'Xin lỗi!',
            'Bạn không làm gì sai — khi ra về hãy cảm ơn và chào tạm biệt.',
          ),
        ),
        other(
          '再见，欢迎下次再来！',
          'Zàijiàn, huānyíng xià cì zài lái!',
          'Tạm biệt, hẹn gặp lại lần sau!',
        ),
      ],
      words: [zh('慢走', 'màn zǒu', 'đi cẩn thận (lời chào khách ra về)')],
      moves: [],
    },
  ],

  interludes: [
    {
      after: 1,
      steps: [
        { move: 'waiterToKitchen' },
        { move: 'chefCooks' },
        { move: 'serveFirst' },
        line(
          'waiter',
          '您的菜来了，请慢用。',
          'Nín de cài lái le, qǐng màn yòng.',
          'Món của anh/chị đây, mời anh/chị dùng bữa.',
        ),
        { move: 'waiterWait' },
      ],
    },
    {
      after: 2,
      steps: [
        { move: 'takeBeefNoodles' },
        { move: 'waiterToKitchen' },
        { move: 'chefCooks' },
        { move: 'serveSwap' },
        line(
          'waiter',
          '这是您的西红柿鸡蛋面，请慢用。',
          'Zhè shì nín de xīhóngshì jīdàn miàn, qǐng màn yòng.',
          'Đây là mì cà chua trứng của anh/chị, mời anh/chị dùng bữa.',
        ),
        { move: 'waiterWait' },
        { move: 'finishMeal' },
      ],
    },
    { after: 3, steps: [] },
    {
      after: 4,
      steps: [
        { move: 'waiterToTable' },
        { move: 'packBox' },
        { move: 'waiterToDoor' },
        line(
          'cashier',
          '服务员在门口等您。',
          'Fúwùyuán zài ménkǒu děng nín.',
          'Phục vụ đang đợi anh/chị ở cửa.',
        ),
      ],
    },
  ],
};
