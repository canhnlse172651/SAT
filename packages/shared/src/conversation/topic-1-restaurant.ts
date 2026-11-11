/** 022 topic 1 — Nhà hàng 餐厅. 1.1 is the reference script of spec §7, word for word (AC-11.6). */
import type { ConvScript } from './rules.js';
import { other, wrong, you, zh } from './script-kit.js';

export const RESTAURANT: Record<string, ConvScript> = {
  'nha-hang-1': {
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
  },

  'nha-hang-2': {
    context:
      'Bạn đang ăn tối ở một nhà hàng Tứ Xuyên. Món gà vừa mang ra cay quá, bạn muốn đổi món.',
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
          '这个菜太辣了，可以换一个吗？',
          'Zhège cài tài là le, kěyǐ huàn yí ge ma?',
          'Món này cay quá, có thể đổi món khác không?',
        ),
        wrong(
          'meaning',
          '这个菜太好吃了。',
          'Zhège cài tài hǎochī le.',
          'Món này ngon quá.',
          'Câu này khen món ăn ngon, nhưng bạn muốn đổi món vì nó quá cay.',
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
        '不好意思。我们的西红柿鸡蛋不辣，您看可以吗？',
        'Bù hǎoyìsi. Wǒmen de xīhóngshì jīdàn bú là, nín kàn kěyǐ ma?',
        'Xin lỗi anh/chị. Món trứng xào cà chua của quán không cay, anh/chị thấy được không?',
      ),
      you(
        zh('好，就要这个吧。', 'Hǎo, jiù yào zhège ba.', 'Được, lấy món đó nhé.'),
        wrong(
          'meaning',
          '好，我要一个鸡蛋。',
          'Hǎo, wǒ yào yí ge jīdàn.',
          'Được, cho tôi một quả trứng.',
          'Phục vụ gợi ý cả một món (trứng xào cà chua), không phải một quả trứng. Hãy đồng ý chọn món đó.',
        ),
        wrong(
          'context',
          '不，我还要辣的。',
          'Bù, wǒ hái yào là de.',
          'Không, tôi vẫn muốn món cay.',
          'Bạn vừa nói món kia quá cay — chọn tiếp món cay là không hợp.',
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
  },

  'nha-hang-3': {
    context:
      'Bạn ăn xong bữa tối ở nhà hàng và muốn tính tiền. Trên bàn còn ít sủi cảo chưa ăn hết.',
    lines: [
      you(
        zh('服务员，买单！', 'Fúwùyuán, mǎidān!', 'Anh phục vụ ơi, tính tiền!'),
        wrong(
          'context',
          '服务员，点菜！',
          'Fúwùyuán, diǎn cài!',
          'Anh phục vụ ơi, gọi món!',
          'Bạn đã ăn xong, giờ cần tính tiền chứ không gọi món nữa.',
        ),
        wrong(
          'meaning',
          '服务员，我饿了！',
          'Fúwùyuán, wǒ è le!',
          'Anh phục vụ ơi, tôi đói rồi!',
          'Bạn vừa ăn xong, câu này không giúp phục vụ hiểu bạn muốn trả tiền.',
        ),
        'Gọi phục vụ để tính tiền.',
      ),
      other(
        '好的，一共一百二十八块。',
        'Hǎo de, yígòng yìbǎi èrshíbā kuài.',
        'Vâng, tổng cộng một trăm hai mươi tám tệ.',
      ),
      you(
        zh('可以用手机付钱吗？', 'Kěyǐ yòng shǒujī fù qián ma?', 'Trả bằng điện thoại được không?'),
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
      other('可以，请扫这个二维码。', 'Kěyǐ, qǐng sǎo zhège èrwéimǎ.', 'Được, mời quét mã QR này.'),
      you(
        zh('好了，我付了。', 'Hǎo le, wǒ fù le.', 'Xong rồi, tôi trả rồi.'),
        wrong(
          'context',
          '我没有钱。',
          'Wǒ méiyǒu qián.',
          'Tôi không có tiền.',
          'Bạn vừa quét mã trả tiền xong — hãy báo cho phục vụ biết.',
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
          '这些饺子可以打包吗？',
          'Zhèxiē jiǎozi kěyǐ dǎbāo ma?',
          'Chỗ sủi cảo này gói mang về được không?',
        ),
        wrong(
          'meaning',
          '这些饺子可以再做吗？',
          'Zhèxiē jiǎozi kěyǐ zài zuò ma?',
          'Chỗ sủi cảo này làm lại được không?',
          'Bạn muốn mang phần còn lại về, không phải nhờ làm lại món.',
        ),
        wrong(
          'meaning',
          '我要吃你的饺子。',
          'Wǒ yào chī nǐ de jiǎozi.',
          'Tôi muốn ăn sủi cảo của anh.',
          'Câu này nói muốn ăn sủi cảo của phục vụ — không đúng ý. Hãy hỏi gói phần còn lại mang về.',
        ),
        'Xin gói chỗ sủi cảo còn lại mang về.',
      ),
      other(
        '可以，我给您拿个盒子。',
        'Kěyǐ, wǒ gěi nín ná ge hézi.',
        'Được, tôi lấy hộp cho anh/chị.',
      ),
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
        '不客气，欢迎下次再来！',
        'Bú kèqi, huānyíng xià cì zài lái!',
        'Không có gì, hẹn gặp lại lần sau!',
      ),
    ],
    words: [
      zh('买单', 'mǎidān', 'tính tiền'),
      zh('一共', 'yígòng', 'tổng cộng'),
      zh('手机', 'shǒujī', 'điện thoại di động'),
      zh('付钱', 'fù qián', 'trả tiền'),
      zh('扫', 'sǎo', 'quét'),
      zh('二维码', 'èrwéimǎ', 'mã QR'),
      zh('打包', 'dǎbāo', 'gói mang về'),
      zh('盒子', 'hézi', 'cái hộp'),
    ],
  },
};
