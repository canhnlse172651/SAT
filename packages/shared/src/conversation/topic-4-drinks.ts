/** 022 topic 4 — Trà sữa & cà phê 奶茶店和咖啡馆 (spec §7 flows 4.1 – 4.3). */
import { convRole } from './catalogue.js';
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { other, wrong, you, zh } from './script-kit.js';

export const DRINKS: Record<string, ConvScript> = {
  'tra-sua-ca-phe-1': {
    context: 'Trời nóng, bạn ghé quán trà sữa trên đường đi học về.',
    lines: [
      other('要大杯还是中杯？', 'Yào dà bēi háishi zhōng bēi?', 'Cỡ lớn hay cỡ vừa?'),
      you(
        zh('大杯。', 'Dà bēi.', 'Cỡ lớn.'),
        wrong(
          'meaning',
          '还是。',
          'Háishi.',
          'Hay là.',
          '还是 chỉ là từ "hay là" trong câu hỏi; hãy chọn một cỡ cốc.',
        ),
        wrong(
          'meaning',
          '很大。',
          'Hěn dà.',
          'Rất to.',
          'Nhân viên hỏi bạn chọn cỡ cốc nào trong hai cỡ; hãy nói tên cỡ cốc.',
        ),
      ),
      other(
        '甜度呢？正常、七分糖、五分糖还是不加糖？',
        'Tiándù ne? Zhèngcháng, qī fēn táng, wǔ fēn táng háishi bù jiā táng?',
        'Độ ngọt thì sao? Bình thường, 70% đường, 50% đường hay không đường?',
      ),
      you(
        zh('五分糖，谢谢。', 'Wǔ fēn táng, xièxie.', '50% đường, cảm ơn.'),
        wrong(
          'meaning',
          '五块钱，谢谢。',
          'Wǔ kuài qián, xièxie.',
          'Năm tệ, cảm ơn.',
          'Nhân viên hỏi độ ngọt, không hỏi giá tiền.',
        ),
        wrong(
          'meaning',
          '十分糖，谢谢。',
          'Shí fēn táng, xièxie.',
          'Ngọt hoàn toàn, cảm ơn.',
          '十分糖 là ngọt đầy đủ. Bạn muốn uống nửa đường thôi.',
        ),
      ),
      other(
        '冰呢？少冰还是去冰？',
        'Bīng ne? Shǎo bīng háishi qù bīng?',
        'Đá thì sao? Ít đá hay không đá?',
      ),
      you(
        zh('少冰。', 'Shǎo bīng.', 'Ít đá.'),
        wrong(
          'meaning',
          '多冰。',
          'Duō bīng.',
          'Nhiều đá.',
          'Bạn muốn ít đá, không phải nhiều đá.',
        ),
        wrong(
          'context',
          '少糖。',
          'Shǎo táng.',
          'Ít đường.',
          'Độ ngọt bạn đã chọn rồi; bây giờ nhân viên hỏi về đá (冰).',
        ),
      ),
      you(
        zh('加珍珠。', 'Jiā zhēnzhū.', 'Thêm trân châu.'),
        wrong(
          'meaning',
          '加一个人。',
          'Jiā yí ge rén.',
          'Thêm một người.',
          'Bạn muốn thêm trân châu (珍珠) vào cốc, không phải thêm người.',
        ),
        wrong(
          'context',
          '加珍珠吗？',
          'Jiā zhēnzhū ma?',
          'Thêm trân châu không?',
          'Câu này lại hỏi ngược nhân viên. Bạn là người gọi đồ uống, hãy nói bạn muốn thêm.',
        ),
        'Thêm trân châu vào trà sữa.',
      ),
      other(
        '好的。在这儿喝还是带走？',
        'Hǎo de. Zài zhèr hē háishi dài zǒu?',
        'Vâng. Uống ở đây hay mang đi?',
      ),
      you(
        zh('带走。多少钱？', 'Dài zǒu. Duōshao qián?', 'Mang đi. Bao nhiêu tiền?'),
        wrong(
          'meaning',
          '带走你。',
          'Dài zǒu nǐ.',
          'Mang bạn đi.',
          'Câu này nghĩa là "mang chị đi"! Hãy nói mang đồ uống đi và hỏi giá.',
        ),
        wrong(
          'context',
          '我不要了。',
          'Wǒ bú yào le.',
          'Tôi không lấy nữa.',
          'Bạn đã chọn xong đồ uống; giờ chỉ cần nói mang đi và hỏi giá.',
        ),
      ),
      other('二十二块，请扫码。', "Èrshí'èr kuài, qǐng sǎo mǎ.", 'Hai mươi hai tệ, mời quét mã.'),
    ],
    words: [
      zh('奶茶', 'nǎichá', 'trà sữa'),
      zh('杯', 'bēi', 'cốc (lượng từ)'),
      zh('还是', 'háishi', 'hay là'),
      zh('甜度', 'tiándù', 'độ ngọt'),
      zh('糖', 'táng', 'đường'),
      zh('冰', 'bīng', 'đá'),
      zh('少', 'shǎo', 'ít'),
      zh('珍珠', 'zhēnzhū', 'trân châu'),
      zh('带走', 'dài zǒu', 'mang đi'),
    ],
  },

  'tra-sua-ca-phe-2': {
    context: 'Bạn muốn gọi một cốc cà phê để uống trước giờ học.',
    lines: [
      other('热的还是冰的？', 'Rè de háishi bīng de?', 'Nóng hay đá?'),
      you(
        zh('热的。', 'Rè de.', 'Nóng.'),
        wrong(
          'meaning',
          '是的。',
          'Shì de.',
          'Đúng vậy.',
          'Nhân viên hỏi chọn nóng hay đá; trả lời "đúng vậy" không cho biết bạn chọn gì.',
        ),
        wrong(
          'context',
          '很好。',
          'Hěn hǎo.',
          'Rất tốt.',
          'Câu này không trả lời câu hỏi. Hãy chọn một trong hai: nóng hoặc đá.',
        ),
      ),
      you(
        zh('多少钱？', 'Duōshao qián?', 'Bao nhiêu tiền?'),
        wrong('meaning', '几点？', 'Jǐ diǎn?', 'Mấy giờ?', '几点 là hỏi giờ, không phải hỏi giá.'),
        wrong(
          'context',
          '你是谁？',
          'Nǐ shì shéi?',
          'Bạn là ai?',
          'Bạn muốn biết giá cà phê, không cần hỏi nhân viên là ai.',
        ),
        'Hỏi giá cốc cà phê.',
      ),
      other('十五块。', 'Shíwǔ kuài.', 'Mười lăm tệ.'),
      you(
        zh('给你钱。谢谢！', 'Gěi nǐ qián. Xièxie!', 'Gửi bạn tiền. Cảm ơn!'),
        wrong(
          'context',
          '不客气！',
          'Bú kèqi!',
          'Không có gì!',
          '不客气 dùng để đáp lời cảm ơn. Bạn đang trả tiền — hãy đưa tiền và cảm ơn.',
        ),
        wrong(
          'meaning',
          '给我钱。',
          'Gěi wǒ qián.',
          'Đưa tiền cho tôi.',
          'Bạn là người mua nên đưa tiền cho nhân viên, không phải nhận tiền.',
        ),
      ),
      other('谢谢！你的咖啡。', 'Xièxie! Nǐ de kāfēi.', 'Cảm ơn! Cà phê của bạn đây.'),
    ],
    words: [
      zh('咖啡', 'kāfēi', 'cà phê'),
      zh('杯', 'bēi', 'cốc (lượng từ)'),
      zh('热', 'rè', 'nóng'),
      zh('冰', 'bīng', 'đá, lạnh'),
      zh('还是', 'háishi', 'hay là'),
      zh('块', 'kuài', 'tệ (đơn vị tiền)'),
    ],
  },

  'tra-sua-ca-phe-3': {
    context: 'Bạn đã gọi một cốc trà sữa ít đường nhưng uống thấy rất ngọt. Bạn quay lại quầy.',
    lines: [
      other('怎么了？有什么问题？', 'Zěnme le? Yǒu shénme wèntí?', 'Sao vậy ạ? Có vấn đề gì ạ?'),
      you(
        zh(
          '我点的是少糖，可是这杯太甜了。',
          'Wǒ diǎn de shì shǎo táng, kěshì zhè bēi tài tián le.',
          'Tôi gọi ít đường, nhưng cốc này ngọt quá.',
        ),
        wrong(
          'grammar',
          '我点的是少糖，所以这杯太甜了。',
          'Wǒ diǎn de shì shǎo táng, suǒyǐ zhè bēi tài tián le.',
          'Tôi gọi ít đường, vì vậy cốc này ngọt quá.',
          '所以 nghĩa là "vì vậy", không hợp ở đây. Hai ý trái ngược nhau cần một từ nối mang nghĩa "nhưng".',
        ),
        wrong(
          'meaning',
          '我点的是少糖，这杯不太甜。',
          'Wǒ diǎn de shì shǎo táng, zhè bēi bú tài tián.',
          'Tôi gọi ít đường, cốc này không ngọt lắm.',
          'Nếu không ngọt lắm thì đồ uống đúng rồi. Vấn đề là cốc này ngọt quá.',
        ),
      ),
      other(
        '真对不起！我看一下小票。是我们做错了，给您重新做一杯，可以吗？',
        'Zhēn duìbuqǐ! Wǒ kàn yíxià xiǎopiào. Shì wǒmen zuòcuò le, gěi nín chóngxīn zuò yì bēi, kěyǐ ma?',
        'Thật xin lỗi! Để tôi xem hóa đơn. Là quán làm nhầm rồi, làm lại cho anh/chị một cốc khác được không ạ?',
      ),
      you(
        zh('好的，没关系。', 'Hǎo de, méi guānxi.', 'Vâng, không sao.'),
        wrong(
          'polite',
          '不用了，我不喝了，你喝吧。',
          'Bú yòng le, wǒ bù hē le, nǐ hē ba.',
          'Thôi khỏi, tôi không uống nữa, chị uống đi.',
          'Nhân viên đã xin lỗi và muốn làm lại; đẩy cốc cho họ uống là thiếu lịch sự.',
        ),
        wrong(
          'context',
          '好的，给您重新做一杯。',
          'Hǎo de, gěi nín chóngxīn zuò yì bēi.',
          'Vâng, làm lại cho anh/chị một cốc.',
          'Đây là câu của nhân viên. Bạn chỉ cần đồng ý và nói không sao.',
        ),
      ),
      you(
        zh('要等多长时间？', 'Yào děng duō cháng shíjiān?', 'Phải đợi bao lâu?'),
        wrong(
          'meaning',
          '要等多少钱？',
          'Yào děng duōshao qián?',
          'Phải đợi bao nhiêu tiền?',
          '多少钱 là hỏi giá tiền. Muốn hỏi thời gian hãy hỏi "bao lâu".',
        ),
        wrong(
          'context',
          '现在几点？',
          'Xiànzài jǐ diǎn?',
          'Bây giờ là mấy giờ?',
          'Bạn muốn biết còn phải đợi bao lâu, không phải giờ hiện tại.',
        ),
        'Hỏi phải đợi bao lâu.',
      ),
      other(
        '大概五分钟，请您稍等。',
        'Dàgài wǔ fēnzhōng, qǐng nín shāo děng.',
        'Khoảng năm phút, xin anh/chị chờ một chút.',
      ),
      other(
        '您的奶茶，少糖。真不好意思！',
        'Nín de nǎichá, shǎo táng. Zhēn bù hǎoyìsi!',
        'Trà sữa ít đường của anh/chị đây. Thật ngại quá!',
      ),
      you(
        zh('没事，谢谢你！', 'Méi shì, xièxie nǐ!', 'Không sao, cảm ơn chị!'),
        wrong(
          'context',
          '又错了吗？',
          'Yòu cuò le ma?',
          'Lại sai nữa à?',
          'Bạn chưa uống thử cốc mới. Nhân viên đã sửa lỗi — hãy cảm ơn.',
        ),
        wrong(
          'meaning',
          '谢谢，再给我做一杯。',
          'Xièxie, zài gěi wǒ zuò yì bēi.',
          'Cảm ơn, làm thêm cho tôi một cốc nữa.',
          'Bạn chỉ cần một cốc đúng như đã gọi; không cần làm thêm.',
        ),
      ),
    ],
    words: [
      zh('不好意思', 'bù hǎoyìsi', 'xin lỗi, ngại quá'),
      zh('好像', 'hǎoxiàng', 'hình như'),
      zh('甜', 'tián', 'ngọt'),
      zh('可是', 'kěshì', 'nhưng'),
      zh('错', 'cuò', 'sai, nhầm'),
      zh('小票', 'xiǎopiào', 'hóa đơn'),
      zh('重新', 'chóngxīn', 'lại từ đầu'),
      zh('大概', 'dàgài', 'khoảng'),
      zh('稍等', 'shāo děng', 'chờ một chút'),
    ],
  },
};

/** V26-58: the conversation of the topic (§7 "Mở đầu cuộc hội thoại"); branch k = situation tra-sua-ca-phe-k. */
export const DRINKS_VISIT: ConvVisit = {
  opener: convRole('Nhân viên quán', '店员', 'diànyuán'),
  you: 'Khách',
  context: 'Bạn bước tới quầy gọi đồ uống của một quán trà sữa kiêm cà phê.',
  opening: [
    zh('你好！想喝点儿什么？', 'Nǐ hǎo! Xiǎng hē diǎnr shénme?', 'Chào bạn! Bạn muốn uống gì?'),
  ],
  branches: [
    {
      choice: zh('我要一杯奶茶。', 'Wǒ yào yì bēi nǎichá.', 'Cho tôi một cốc trà sữa.'),
      again: zh('我还要一杯奶茶。', 'Wǒ hái yào yì bēi nǎichá.', 'Cho tôi thêm một cốc trà sữa.'),
      transition: [],
      more: zh('还要别的吗？', 'Hái yào biéde ma?', 'Bạn còn cần gì khác không?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh('我要一杯咖啡。', 'Wǒ yào yì bēi kāfēi.', 'Cho tôi một cốc cà phê.'),
      again: zh('我还要一杯咖啡。', 'Wǒ hái yào yì bēi kāfēi.', 'Cho tôi thêm một cốc cà phê.'),
      transition: [],
      more: zh('还要别的吗？', 'Hái yào biéde ma?', 'Bạn còn cần gì khác không?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh(
        '不好意思，我的饮料做错了。',
        'Bù hǎoyìsi, wǒ de yǐnliào zuòcuò le.',
        'Xin lỗi, đồ uống của tôi bị làm nhầm rồi.',
      ),
      again: zh(
        '还有，我的饮料做错了。',
        'Hái yǒu, wǒ de yǐnliào zuòcuò le.',
        'Còn nữa, đồ uống của tôi bị làm nhầm rồi.',
      ),
      transition: [],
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
