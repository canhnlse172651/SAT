/** 022 topic 3 — Siêu thị & chợ 超市和市场 (spec §7 flows 3.1 – 3.3). */
import { convRole } from './catalogue.js';
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { other, wrong, you, zh } from './script-kit.js';

export const MARKET: Record<string, ConvScript> = {
  'sieu-thi-cho-1': {
    context: 'Bạn muốn mua sữa và hoa quả trong siêu thị.',
    lines: [
      other(
        '牛奶在那儿，在水的后面。',
        'Niúnǎi zài nàr, zài shuǐ de hòumiàn.',
        'Sữa ở đằng kia, phía sau chỗ nước.',
      ),
      you(
        zh('谢谢！水果呢？', 'Xièxie! Shuǐguǒ ne?', 'Cảm ơn! Còn hoa quả?'),
        wrong(
          'meaning',
          '谢谢！水呢？',
          'Xièxie! Shuǐ ne?',
          'Cảm ơn! Còn nước?',
          'Chỗ để nước nhân viên vừa nói rồi; bạn muốn tìm hoa quả.',
        ),
        wrong(
          'context',
          '不客气！水果呢？',
          'Bú kèqi! Shuǐguǒ ne?',
          'Không có gì! Còn hoa quả?',
          '不客气 là câu đáp lời cảm ơn. Nhân viên vừa giúp bạn nên bạn mới là người cảm ơn.',
        ),
      ),
      other(
        '水果在前面，左边。',
        'Shuǐguǒ zài qiánmiàn, zuǒbian.',
        'Hoa quả ở phía trước, bên trái.',
      ),
      you(
        zh('请问，苹果多少钱？', 'Qǐngwèn, píngguǒ duōshao qián?', 'Xin hỏi táo bao nhiêu tiền?'),
        wrong(
          'meaning',
          '请问，苹果几点？',
          'Qǐngwèn, píngguǒ jǐ diǎn?',
          'Xin hỏi táo mấy giờ?',
          '几点 là hỏi giờ, không phải hỏi giá.',
        ),
        wrong(
          'meaning',
          '请问，我多少钱？',
          'Qǐngwèn, wǒ duōshao qián?',
          'Xin hỏi tôi bao nhiêu tiền?',
          'Câu này hỏi giá của "tôi". Hãy hỏi giá của táo.',
        ),
        'Bạn đã tới quầy hoa quả. Hỏi giá táo.',
      ),
      other('苹果十块钱一斤。', 'Píngguǒ shí kuài qián yì jīn.', 'Táo mười tệ một cân.'),
      you(
        zh('好，谢谢你！', 'Hǎo, xièxie nǐ!', 'Vâng, cảm ơn chị!'),
        wrong(
          'meaning',
          '对不起！',
          'Duìbuqǐ!',
          'Xin lỗi!',
          'Bạn không làm gì sai cả; nhân viên giúp bạn thì hãy cảm ơn.',
        ),
        wrong(
          'context',
          '你好！',
          'Nǐ hǎo!',
          'Xin chào!',
          'Bạn đã chào lúc đầu rồi; cuối cuộc nói chuyện hãy cảm ơn.',
        ),
      ),
      other('不客气！', 'Bú kèqi!', 'Không có gì!'),
    ],
    words: [
      zh('牛奶', 'niúnǎi', 'sữa'),
      zh('哪儿', 'nǎr', 'ở đâu'),
      zh('后面', 'hòumiàn', 'phía sau'),
      zh('水果', 'shuǐguǒ', 'hoa quả'),
      zh('前面', 'qiánmiàn', 'phía trước'),
      zh('苹果', 'píngguǒ', 'táo'),
      zh('斤', 'jīn', 'cân (nửa ki-lô-gam)'),
    ],
  },

  'sieu-thi-cho-2': {
    context: 'Bạn ra chợ hoa quả ngay cạnh siêu thị. Táo ở sạp này trông rất tươi.',
    lines: [
      other(
        '你好，想买点儿什么？',
        'Nǐ hǎo, xiǎng mǎi diǎnr shénme?',
        'Chào bạn, muốn mua gì nào?',
      ),
      you(
        zh('苹果多少钱一斤？', 'Píngguǒ duōshao qián yì jīn?', 'Táo bao nhiêu tiền một cân?'),
        wrong(
          'meaning',
          '苹果多少钱一个人？',
          'Píngguǒ duōshao qián yí ge rén?',
          'Táo bao nhiêu tiền một người?',
          '一个人 là một người. Táo ở chợ bán theo cân (斤).',
        ),
        wrong(
          'context',
          '苹果好吃吗？我不买。',
          'Píngguǒ hǎochī ma? Wǒ bù mǎi.',
          'Táo có ngon không? Tôi không mua.',
          'Bạn đang muốn mua táo; nói không mua thì không cần hỏi gì nữa.',
        ),
      ),
      other('十二块一斤。', "Shí'èr kuài yì jīn.", 'Mười hai tệ một cân.'),
      you(
        zh('太贵了，便宜一点儿吧。', 'Tài guì le, piányi yìdiǎnr ba.', 'Đắt quá, bớt chút đi.'),
        wrong(
          'meaning',
          '太便宜了，贵一点儿吧。',
          'Tài piányi le, guì yìdiǎnr ba.',
          'Rẻ quá, đắt hơn chút đi.',
          'Câu này xin bán đắt hơn! Khi mặc cả bạn muốn giá rẻ hơn.',
        ),
        wrong(
          'polite',
          '太贵了，你是坏人。',
          'Tài guì le, nǐ shì huàirén.',
          'Đắt quá, chị là người xấu.',
          'Mặc cả cần lịch sự; nói người bán là người xấu sẽ làm họ không muốn bớt giá.',
        ),
      ),
      other(
        '你买两斤，我给你十块一斤。',
        'Nǐ mǎi liǎng jīn, wǒ gěi nǐ shí kuài yì jīn.',
        'Bạn mua hai cân thì tôi để mười tệ một cân.',
      ),
      you(
        zh('好，我要两斤。', 'Hǎo, wǒ yào liǎng jīn.', 'Được, tôi lấy hai cân.'),
        wrong(
          'grammar',
          '好，我要二斤。',
          'Hǎo, wǒ yào èr jīn.',
          'Được, tôi lấy hai cân.',
          'Trước lượng từ (斤, 个, 杯…) số 2 nói là 两, không nói 二.',
        ),
        wrong(
          'context',
          '好，我要一个。',
          'Hǎo, wǒ yào yí ge.',
          'Được, tôi lấy một quả.',
          'Giá rẻ chỉ có khi mua hai cân; mua một quả thì không được giá đó.',
        ),
      ),
      other('一共二十块。', 'Yígòng èrshí kuài.', 'Tổng cộng hai mươi tệ.'),
      you(
        zh('给你五十块。', 'Gěi nǐ wǔshí kuài.', 'Gửi chị năm mươi tệ.'),
        wrong(
          'context',
          '我没有钱，你给我吧。',
          'Wǒ méiyǒu qián, nǐ gěi wǒ ba.',
          'Tôi không có tiền, chị cho tôi đi.',
          'Mua hàng thì phải trả tiền; hãy đưa tiền cho người bán.',
        ),
        wrong(
          'meaning',
          '给你五十斤。',
          'Gěi nǐ wǔshí jīn.',
          'Gửi chị năm mươi cân.',
          '斤 là đơn vị cân hàng; tiền thì nói 块.',
        ),
      ),
      other('找你三十。', 'Zhǎo nǐ sānshí.', 'Thối lại bạn ba mươi.'),
      you(
        zh('对，三十块。谢谢！', 'Duì, sānshí kuài. Xièxie!', 'Đúng rồi, ba mươi tệ. Cảm ơn!'),
        wrong(
          'meaning',
          '不对，你找我四十。',
          'Bú duì, nǐ zhǎo wǒ sìshí.',
          'Không đúng, chị thối tôi bốn mươi.',
          'Năm mươi trừ hai mươi là ba mươi — người bán thối đúng rồi.',
        ),
        wrong(
          'context',
          '三十块？太贵了！',
          'Sānshí kuài? Tài guì le!',
          'Ba mươi tệ? Đắt quá!',
          'Ba mươi tệ là tiền thối lại cho bạn, không phải giá phải trả thêm.',
        ),
      ),
    ],
    words: [
      zh('斤', 'jīn', 'cân (nửa ki-lô-gam)'),
      zh('贵', 'guì', 'đắt'),
      zh('便宜', 'piányi', 'rẻ'),
      zh('一点儿', 'yìdiǎnr', 'một chút'),
      zh('一共', 'yígòng', 'tổng cộng'),
      zh('找钱', 'zhǎo qián', 'thối tiền'),
      zh('块', 'kuài', 'tệ (đơn vị tiền)'),
    ],
  },

  'sieu-thi-cho-3': {
    context: 'Bạn mang giỏ hàng tới quầy thu ngân của siêu thị.',
    lines: [
      other(
        '你好，有会员卡吗？',
        'Nǐ hǎo, yǒu huìyuánkǎ ma?',
        'Chào bạn, bạn có thẻ thành viên không?',
      ),
      you(
        zh('没有。', 'Méiyǒu.', 'Không có.'),
        wrong(
          'meaning',
          '有，我有很多钱。',
          'Yǒu, wǒ yǒu hěn duō qián.',
          'Có, tôi có nhiều tiền.',
          'Thu ngân hỏi thẻ thành viên (会员卡), không hỏi tiền.',
        ),
        wrong(
          'grammar',
          '不是。',
          'Bú shì.',
          'Không phải.',
          'Câu hỏi dùng động từ 有 thì câu trả lời phủ định cũng dùng 有 (thêm 没 phía trước), không dùng 不是.',
        ),
      ),
      other('要袋子吗？', 'Yào dàizi ma?', 'Bạn có cần túi không?'),
      you(
        zh('要一个，谢谢。', 'Yào yí ge, xièxie.', 'Cho tôi một cái, cảm ơn.'),
        wrong(
          'context',
          '不要，我要两斤。',
          'Bú yào, wǒ yào liǎng jīn.',
          'Không, tôi lấy hai cân.',
          'Thu ngân hỏi bạn có cần túi đựng không, không hỏi mua bao nhiêu cân.',
        ),
        wrong(
          'polite',
          '给我袋子！',
          'Gěi wǒ dàizi!',
          'Đưa túi cho tôi!',
          'Câu này cộc lốc như ra lệnh. Hãy nói số lượng và cảm ơn.',
        ),
      ),
      other(
        '好的，一共八十六块五。',
        'Hǎo de, yígòng bāshíliù kuài wǔ.',
        'Vâng, tổng cộng tám mươi sáu tệ rưỡi.',
      ),
      you(
        zh('可以用手机付吗？', 'Kěyǐ yòng shǒujī fù ma?', 'Trả bằng điện thoại được không?'),
        wrong(
          'meaning',
          '可以用手机买手机吗？',
          'Kěyǐ yòng shǒujī mǎi shǒujī ma?',
          'Có thể dùng điện thoại mua điện thoại không?',
          'Bạn muốn trả tiền cho giỏ hàng, không mua điện thoại.',
        ),
        wrong(
          'context',
          '八十六块五？我不要了！',
          'Bāshíliù kuài wǔ? Wǒ bú yào le!',
          'Tám mươi sáu tệ rưỡi? Tôi không lấy nữa!',
          'Bạn đã chọn hàng xong và chỉ cần hỏi cách trả tiền.',
        ),
      ),
      other('可以，请扫这个码。', 'Kěyǐ, qǐng sǎo zhège mǎ.', 'Được, mời quét mã này.'),
      you(
        zh(
          '好了。可以给我小票吗？',
          'Hǎo le. Kěyǐ gěi wǒ xiǎopiào ma?',
          'Xong rồi. Cho tôi xin hóa đơn được không?',
        ),
        wrong(
          'meaning',
          '好了。可以给我小狗吗？',
          'Hǎo le. Kěyǐ gěi wǒ xiǎogǒu ma?',
          'Xong rồi. Cho tôi con chó nhỏ được không?',
          '小狗 là chó con. Bạn cần tờ hóa đơn mua hàng.',
        ),
        wrong(
          'context',
          '好了。你给我钱吧。',
          'Hǎo le. Nǐ gěi wǒ qián ba.',
          'Xong rồi. Chị đưa tiền cho tôi đi.',
          'Bạn là người trả tiền; hãy xin hóa đơn mua hàng.',
        ),
      ),
      other('给您小票。', 'Gěi nín xiǎopiào.', 'Gửi anh/chị hóa đơn.'),
    ],
    words: [
      zh('会员卡', 'huìyuánkǎ', 'thẻ thành viên'),
      zh('袋子', 'dàizi', 'túi'),
      zh('一共', 'yígòng', 'tổng cộng'),
      zh('手机', 'shǒujī', 'điện thoại di động'),
      zh('付', 'fù', 'trả (tiền)'),
      zh('扫', 'sǎo', 'quét'),
      zh('码', 'mǎ', 'mã'),
      zh('小票', 'xiǎopiào', 'hóa đơn mua hàng'),
    ],
  },
};

/** V26-58: the conversation of the topic (§7 "Mở đầu cuộc hội thoại"); branch k = situation sieu-thi-cho-k. */
export const MARKET_VISIT: ConvVisit = {
  opener: convRole('Nhân viên siêu thị', '店员', 'diànyuán'),
  you: 'Khách hàng',
  context: 'Bạn vào một siêu thị cạnh chợ. Một nhân viên đang xếp hàng lên kệ quay sang hỏi bạn.',
  opening: [zh('你好！你要买什么？', 'Nǐ hǎo! Nǐ yào mǎi shénme?', 'Chào bạn! Bạn muốn mua gì?')],
  branches: [
    {
      choice: zh('请问，牛奶在哪儿？', 'Qǐngwèn, niúnǎi zài nǎr?', 'Xin hỏi, sữa ở đâu?'),
      again: zh('还有，牛奶在哪儿？', 'Hái yǒu, niúnǎi zài nǎr?', 'Còn nữa, sữa ở đâu?'),
      transition: [
        zh('你可以问店员。', 'Nǐ kěyǐ wèn diànyuán.', 'Bạn có thể hỏi nhân viên siêu thị.'),
      ],
      more: zh('还要别的吗？', 'Hái yào biéde ma?', 'Bạn còn cần gì khác không?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh(
        '我想去市场买水果。',
        'Wǒ xiǎng qù shìchǎng mǎi shuǐguǒ.',
        'Tôi muốn ra chợ mua hoa quả.',
      ),
      again: zh(
        '我还想去市场买水果。',
        'Wǒ hái xiǎng qù shìchǎng mǎi shuǐguǒ.',
        'Tôi còn muốn ra chợ mua hoa quả.',
      ),
      transition: [zh('市场就在旁边。', 'Shìchǎng jiù zài pángbiān.', 'Chợ ở ngay bên cạnh.')],
      more: zh('还要别的吗？', 'Hái yào biéde ma?', 'Bạn còn cần gì khác không?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh(
        '我买好了，在哪儿付钱？',
        'Wǒ mǎihǎo le, zài nǎr fù qián?',
        'Tôi mua xong rồi, trả tiền ở đâu?',
      ),
      again: zh(
        '我买好了，在哪儿付钱？',
        'Wǒ mǎihǎo le, zài nǎr fù qián?',
        'Tôi mua xong rồi, trả tiền ở đâu?',
      ),
      transition: [
        zh('请去那边付钱。', 'Qǐng qù nàbian fù qián.', 'Mời bạn ra đằng kia trả tiền.'),
      ],
      more: zh('还要别的吗？', 'Hái yào biéde ma?', 'Bạn còn cần gì khác không?'),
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
