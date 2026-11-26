/** 022 topic 5 — Đi lại & hỏi đường 出行和问路 (spec §7 flows 5.1 – 5.3). */
import { convRole } from './catalogue.js';
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { other, wrong, you, zh } from './script-kit.js';

export const TRAVEL: Record<string, ConvScript> = {
  'di-lai-1': {
    context: 'Bạn muốn đi tàu điện ngầm nhưng không biết ga ở đâu.',
    lines: [
      other(
        '往前走，然后往左走。',
        'Wǎng qián zǒu, ránhòu wǎng zuǒ zǒu.',
        'Đi thẳng về phía trước, rồi rẽ trái.',
      ),
      you(
        zh(
          '往前走，然后往左，对吗？',
          'Wǎng qián zǒu, ránhòu wǎng zuǒ, duì ma?',
          'Đi thẳng, rồi rẽ trái, đúng không?',
        ),
        wrong(
          'meaning',
          '往前走，然后往右，对吗？',
          'Wǎng qián zǒu, ránhòu wǎng yòu, duì ma?',
          'Đi thẳng, rồi rẽ phải, đúng không?',
          'Người qua đường nói rẽ trái (左), không phải rẽ phải.',
        ),
        wrong(
          'meaning',
          '往后走，然后往左，对吗？',
          'Wǎng hòu zǒu, ránhòu wǎng zuǒ, duì ma?',
          'Đi lùi lại, rồi rẽ trái, đúng không?',
          'Người qua đường bảo đi về phía trước (前), không phải phía sau.',
        ),
      ),
      other('对。', 'Duì.', 'Đúng.'),
      you(
        zh('远不远？', 'Yuǎn bu yuǎn?', 'Có xa không?'),
        wrong(
          'grammar',
          '远不远吗？',
          'Yuǎn bu yuǎn ma?',
          'Có xa không à?',
          'Câu hỏi kiểu "A 不 A" đã là câu hỏi, không thêm 吗 ở cuối.',
        ),
        wrong(
          'meaning',
          '大不大？',
          'Dà bu dà?',
          'Có to không?',
          'Bạn muốn biết đi bộ tới ga có xa không, không hỏi ga to hay nhỏ.',
        ),
        'Hỏi ga có xa không.',
      ),
      other(
        '不远，走五分钟就到。',
        'Bù yuǎn, zǒu wǔ fēnzhōng jiù dào.',
        'Không xa, đi bộ năm phút là tới.',
      ),
      you(
        zh('太好了，谢谢你！', 'Tài hǎo le, xièxie nǐ!', 'Tốt quá, cảm ơn anh!'),
        wrong(
          'meaning',
          '太远了，再见！',
          'Tài yuǎn le, zàijiàn!',
          'Xa quá, tạm biệt!',
          'Người qua đường vừa nói không xa, chỉ năm phút đi bộ.',
        ),
        wrong(
          'context',
          '不客气！',
          'Bú kèqi!',
          'Không có gì!',
          '不客气 dùng để đáp lời cảm ơn; người qua đường vừa giúp bạn, hãy cảm ơn.',
        ),
      ),
      other('不客气！', 'Bú kèqi!', 'Không có gì!'),
    ],
    words: [
      zh('地铁站', 'dìtiězhàn', 'ga tàu điện ngầm'),
      zh('往', 'wǎng', 'về phía'),
      zh('然后', 'ránhòu', 'sau đó'),
      zh('左', 'zuǒ', 'bên trái'),
      zh('远', 'yuǎn', 'xa'),
      zh('分钟', 'fēnzhōng', 'phút'),
    ],
  },

  'di-lai-2': {
    context: 'Bạn lên taxi để tới Đại học Bắc Kinh, chín giờ bạn có giờ học.',
    lines: [
      other('你好，去哪儿？', 'Nǐ hǎo, qù nǎr?', 'Chào bạn, đi đâu?'),
      you(
        zh(
          '你好，我去北京大学。',
          'Nǐ hǎo, wǒ qù Běijīng Dàxué.',
          'Chào anh, tôi đi Đại học Bắc Kinh.',
        ),
        wrong(
          'grammar',
          '你好，我是北京大学。',
          'Nǐ hǎo, wǒ shì Běijīng Dàxué.',
          'Chào anh, tôi là Đại học Bắc Kinh.',
          '是 nói ai là gì. Muốn nói nơi muốn đến, hãy dùng động từ "đi".',
        ),
        wrong(
          'meaning',
          '你好，我从北京大学来。',
          'Nǐ hǎo, wǒ cóng Běijīng Dàxué lái.',
          'Chào anh, tôi từ Đại học Bắc Kinh tới.',
          'Câu này nói nơi bạn đi từ đó, không phải nơi bạn muốn đến.',
        ),
      ),
      other('好。你着急吗？', 'Hǎo. Nǐ zháojí ma?', 'Được. Bạn có vội không?'),
      you(
        zh(
          '有点儿着急，九点要上课。',
          'Yǒudiǎnr zháojí, jiǔ diǎn yào shàngkè.',
          'Hơi vội, chín giờ tôi phải lên lớp.',
        ),
        wrong(
          'polite',
          '着急，你开快点儿！',
          'Zháojí, nǐ kāi kuài diǎnr!',
          'Vội, anh lái nhanh lên!',
          'Ra lệnh tài xế lái nhanh là thiếu lịch sự và không an toàn. Hãy nói bạn hơi vội và vì sao.',
        ),
        wrong(
          'meaning',
          '不着急，九点要上课。',
          'Bù zháojí, jiǔ diǎn yào shàngkè.',
          'Không vội, chín giờ tôi phải lên lớp.',
          'Nếu chín giờ phải lên lớp thì bạn đang vội. Hai ý trong câu này mâu thuẫn.',
        ),
      ),
      other(
        '好，我们走这条路，比较快。',
        'Hǎo, wǒmen zǒu zhè tiáo lù, bǐjiào kuài.',
        'Được, mình đi đường này, nhanh hơn.',
      ),
      you(
        zh(
          '师傅，请在前面的门口停一下。',
          'Shīfu, qǐng zài qiánmiàn de ménkǒu tíng yíxià.',
          'Bác tài, làm ơn dừng ở cổng phía trước.',
        ),
        wrong(
          'meaning',
          '师傅，请在前面的门口等一下。',
          'Shīfu, qǐng zài qiánmiàn de ménkǒu děng yíxià.',
          'Bác tài, làm ơn đợi một chút ở cổng phía trước.',
          '等 là đợi. Bạn muốn xe dừng lại để xuống.',
        ),
        wrong(
          'polite',
          '停车！停车！',
          'Tíng chē! Tíng chē!',
          'Dừng xe! Dừng xe!',
          'Hét lên như vậy làm tài xế giật mình. Hãy gọi tài xế lịch sự và nói rõ muốn dừng ở đâu.',
        ),
        'Sắp tới nơi. Nhờ tài xế dừng ở cổng phía trước.',
      ),
      other('好的，到了。', 'Hǎo de, dào le.', 'Vâng, tới rồi.'),
      you(
        zh('多少钱？', 'Duōshao qián?', 'Bao nhiêu tiền?'),
        wrong(
          'meaning',
          '几点了？',
          'Jǐ diǎn le?',
          'Mấy giờ rồi?',
          'Đã tới nơi, bạn cần hỏi giá tiền chứ không hỏi giờ.',
        ),
        wrong(
          'context',
          '再见！',
          'Zàijiàn!',
          'Tạm biệt!',
          'Bạn chưa trả tiền taxi — đừng chào rồi đi luôn.',
        ),
      ),
      other('三十五块。', 'Sānshíwǔ kuài.', 'Ba mươi lăm tệ.'),
      you(
        zh('给您钱。谢谢师傅！', 'Gěi nín qián. Xièxie shīfu!', 'Gửi bác tiền. Cảm ơn bác tài!'),
        wrong(
          'polite',
          '太贵了，给您二十。',
          'Tài guì le, gěi nín èrshí.',
          'Đắt quá, gửi bác hai mươi.',
          'Giá taxi tính theo đồng hồ; tự trả ít hơn là thiếu lịch sự và không đúng.',
        ),
        wrong(
          'context',
          '不客气，师傅！',
          'Bú kèqi, shīfu!',
          'Không có gì, bác tài!',
          '不客气 là câu đáp lời cảm ơn. Bạn trả tiền và cảm ơn tài xế.',
        ),
      ),
    ],
    words: [
      zh('着急', 'zháojí', 'vội'),
      zh('有点儿', 'yǒudiǎnr', 'hơi, có chút'),
      zh('上课', 'shàngkè', 'lên lớp'),
      zh('条', 'tiáo', 'lượng từ (đường, sông…)'),
      zh('比较', 'bǐjiào', 'khá, tương đối'),
      zh('师傅', 'shīfu', 'bác tài, bác thợ'),
      zh('门口', 'ménkǒu', 'cổng, cửa'),
      zh('停', 'tíng', 'dừng'),
    ],
  },

  'di-lai-3': {
    context: 'Bạn xuống ga tàu điện ngầm và muốn tới vườn bách thú.',
    lines: [
      other('你好，你要去哪儿？', 'Nǐ hǎo, nǐ yào qù nǎr?', 'Chào bạn, bạn muốn đi đâu?'),
      you(
        zh(
          '你好，请问去动物园坐几号线？',
          'Nǐ hǎo, qǐngwèn qù dòngwùyuán zuò jǐ hào xiàn?',
          'Chào chị, xin hỏi đi vườn bách thú thì đi tuyến số mấy?',
        ),
        wrong(
          'grammar',
          '你好，请问去动物园坐几个线？',
          'Nǐ hǎo, qǐngwèn qù dòngwùyuán zuò jǐ ge xiàn?',
          'Chào chị, xin hỏi đi vườn bách thú thì đi mấy cái tuyến?',
          'Hỏi số của tuyến tàu dùng 几号, không dùng 几个.',
        ),
        wrong(
          'context',
          '你好，请问动物园有几只熊猫？',
          'Nǐ hǎo, qǐngwèn dòngwùyuán yǒu jǐ zhī xióngmāo?',
          'Chào chị, xin hỏi vườn bách thú có mấy con gấu trúc?',
          'Bạn đang ở ga và cần biết đi tuyến nào, không hỏi về con vật.',
        ),
        'Hỏi muốn tới vườn bách thú thì đi tuyến số mấy.',
      ),
      other(
        '先坐一号线，再换四号线。',
        'Xiān zuò yī hào xiàn, zài huàn sì hào xiàn.',
        'Trước tiên đi tuyến số 1, rồi đổi sang tuyến số 4.',
      ),
      you(
        zh('在哪个站换？', 'Zài nǎge zhàn huàn?', 'Đổi ở ga nào?'),
        wrong(
          'meaning',
          '在哪个站买？',
          'Zài nǎge zhàn mǎi?',
          'Mua ở ga nào?',
          'Bạn muốn biết đổi tuyến (换) ở ga nào, không hỏi mua gì.',
        ),
        wrong(
          'context',
          '换几号线？',
          'Huàn jǐ hào xiàn?',
          'Đổi sang tuyến số mấy?',
          'Nhân viên vừa nói đổi sang tuyến số 4 rồi; điều bạn chưa biết là đổi ở ga nào.',
        ),
      ),
      other('在西单站换。', 'Zài Xīdān zhàn huàn.', 'Đổi ở ga Tây Đơn.'),
      you(
        zh('请问，在哪儿买票？', 'Qǐngwèn, zài nǎr mǎi piào?', 'Xin hỏi, mua vé ở đâu?'),
        wrong(
          'meaning',
          '请问，在哪儿卖票？',
          'Qǐngwèn, zài nǎr mài piào?',
          'Xin hỏi, bán vé ở đâu?',
          '卖 (mài, thanh 4) là bán; bạn là người mua vé nên dùng 买 (mǎi, thanh 3).',
        ),
        wrong(
          'meaning',
          '请问，票是什么？',
          'Qǐngwèn, piào shì shénme?',
          'Xin hỏi, vé là gì?',
          'Bạn biết vé là gì rồi; hãy hỏi chỗ mua vé.',
        ),
        'Hỏi mua vé ở đâu.',
      ),
      other(
        '在那边的机器买，也可以用手机。',
        'Zài nàbiān de jīqì mǎi, yě kěyǐ yòng shǒujī.',
        'Mua ở máy đằng kia, cũng có thể dùng điện thoại.',
      ),
      you(
        zh('一共要坐几站？', 'Yígòng yào zuò jǐ zhàn?', 'Tổng cộng phải đi mấy ga?'),
        wrong(
          'meaning',
          '一共要坐几个小时？',
          'Yígòng yào zuò jǐ ge xiǎoshí?',
          'Tổng cộng phải đi mấy tiếng?',
          'Bạn muốn biết số ga (站), không hỏi số giờ.',
        ),
        wrong(
          'context',
          '一共要几块钱？',
          'Yígòng yào jǐ kuài qián?',
          'Tổng cộng mấy tệ?',
          'Giá vé bạn sẽ thấy trên máy bán vé; câu hỏi lúc này là đi bao nhiêu ga.',
        ),
        'Hỏi phải đi mấy ga.',
      ),
      other(
        '一共八站，大概三十分钟。',
        'Yígòng bā zhàn, dàgài sānshí fēnzhōng.',
        'Tổng cộng tám ga, khoảng ba mươi phút.',
      ),
      you(
        zh('我知道了，谢谢您！', 'Wǒ zhīdao le, xièxie nín!', 'Tôi biết rồi, cảm ơn chị!'),
        wrong(
          'context',
          '我不知道，再见！',
          'Wǒ bù zhīdào, zàijiàn!',
          'Tôi không biết, tạm biệt!',
          'Nhân viên đã chỉ rõ đường đi; hãy cho biết bạn đã hiểu và cảm ơn.',
        ),
        wrong(
          'meaning',
          '八站？太好吃了！',
          'Bā zhàn? Tài hǎochī le!',
          'Tám ga? Ngon quá!',
          '好吃 dùng cho đồ ăn ngon, không hợp ở đây.',
        ),
      ),
    ],
    words: [
      zh('地铁', 'dìtiě', 'tàu điện ngầm'),
      zh('动物园', 'dòngwùyuán', 'vườn bách thú'),
      zh('号线', 'hào xiàn', 'tuyến số'),
      zh('换', 'huàn', 'đổi'),
      zh('站', 'zhàn', 'ga'),
      zh('票', 'piào', 'vé'),
      zh('机器', 'jīqì', 'máy'),
      zh('大概', 'dàgài', 'khoảng'),
    ],
  },
};

/** V26-58: the conversation of the topic (§7 "Mở đầu cuộc hội thoại"); branch k = situation di-lai-k. */
export const TRAVEL_VISIT: ConvVisit = {
  opener: convRole('Người qua đường', '路人', 'lùrén'),
  you: 'Người hỏi đường',
  context:
    'Bạn đứng ở góc phố có trạm chờ, bãi taxi và lối xuống tàu điện ngầm. Một người qua đường thấy bạn đang nhìn quanh.',
  opening: [zh('你好！你要去哪儿？', 'Nǐ hǎo! Nǐ yào qù nǎr?', 'Chào bạn! Bạn muốn đi đâu?')],
  branches: [
    {
      choice: zh(
        '请问，地铁站在哪儿？',
        'Qǐngwèn, dìtiězhàn zài nǎr?',
        'Xin hỏi, ga tàu điện ngầm ở đâu?',
      ),
      again: zh(
        '还有，地铁站在哪儿？',
        'Hái yǒu, dìtiězhàn zài nǎr?',
        'Còn nữa, ga tàu điện ngầm ở đâu?',
      ),
      transition: [],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh('我想坐出租车。', 'Wǒ xiǎng zuò chūzūchē.', 'Tôi muốn đi taxi.'),
      again: zh('我还想坐出租车。', 'Wǒ hái xiǎng zuò chūzūchē.', 'Tôi còn muốn đi taxi.'),
      transition: [zh('出租车就在那儿。', 'Chūzūchē jiù zài nàr.', 'Taxi ở ngay đằng kia.')],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh(
        '我想坐地铁去动物园。',
        'Wǒ xiǎng zuò dìtiě qù dòngwùyuán.',
        'Tôi muốn đi tàu điện ngầm tới vườn bách thú.',
      ),
      again: zh(
        '我还想坐地铁去动物园。',
        'Wǒ hái xiǎng zuò dìtiě qù dòngwùyuán.',
        'Tôi còn muốn đi tàu điện ngầm tới vườn bách thú.',
      ),
      transition: [
        zh(
          '地铁站就在前面，你可以问工作人员。',
          'Dìtiězhàn jiù zài qiánmiàn, nǐ kěyǐ wèn gōngzuò rényuán.',
          'Ga tàu điện ngầm ở ngay phía trước, bạn có thể hỏi nhân viên.',
        ),
      ],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
  ],
  leave: zh(
    '没有了，谢谢。再见！',
    'Méiyǒu le, xièxie. Zàijiàn!',
    'Không còn gì nữa, cảm ơn. Tạm biệt!',
  ),
  words: [zh('别的', 'biéde', 'khác, cái khác')],
};
