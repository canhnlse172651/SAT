/** 022 topic 6 — Bệnh viện & nhà thuốc 医院和药店 (spec §7 flows 6.1 – 6.3). */
import { convRole } from './catalogue.js';
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { other, wrong, you, zh } from './script-kit.js';

export const CLINIC: Record<string, ConvScript> = {
  'benh-vien-1': {
    context: 'Bạn bị đau họng hai ngày nay và muốn đặt lịch khám ở quầy hướng dẫn.',
    lines: [
      other('好的。您哪里不舒服？', 'Hǎo de. Nín nǎlǐ bù shūfu?', 'Vâng. Anh/chị khó chịu ở đâu?'),
      you(
        zh('我嗓子疼，两天了。', 'Wǒ sǎngzi téng, liǎng tiān le.', 'Tôi đau họng, hai ngày rồi.'),
        wrong(
          'meaning',
          '我嗓子很好，两天了。',
          'Wǒ sǎngzi hěn hǎo, liǎng tiān le.',
          'Họng tôi rất khỏe, hai ngày rồi.',
          'Bạn gọi đi khám vì bị đau họng — nói họng khỏe là sai ý.',
        ),
        wrong(
          'grammar',
          '我两天嗓子疼了。',
          'Wǒ liǎng tiān sǎngzi téng le.',
          'Tôi hai ngày đau họng rồi.',
          'Thời gian kéo dài (hai ngày) đặt sau: nói bị đau trước, rồi mới nói đã bao lâu.',
        ),
      ),
      other('明天上午还是下午？', 'Míngtiān shàngwǔ háishi xiàwǔ?', 'Sáng mai hay chiều mai?'),
      you(
        zh(
          '明天上午十点，可以吗？',
          'Míngtiān shàngwǔ shí diǎn, kěyǐ ma?',
          'Mười giờ sáng mai được không?',
        ),
        wrong(
          'meaning',
          '昨天上午十点，可以吗？',
          'Zuótiān shàngwǔ shí diǎn, kěyǐ ma?',
          'Mười giờ sáng hôm qua được không?',
          '昨天 là hôm qua — không đặt lịch vào ngày đã qua được.',
        ),
        wrong(
          'context',
          '明天晚上十二点，可以吗？',
          "Míngtiān wǎnshang shí'èr diǎn, kěyǐ ma?",
          'Mười hai giờ đêm mai được không?',
          'Nhân viên hỏi bạn chọn buổi sáng hay buổi chiều; nửa đêm không phải giờ khám.',
        ),
      ),
      other(
        '可以。请告诉我您的名字和电话。',
        'Kěyǐ. Qǐng gàosu wǒ nín de míngzi hé diànhuà.',
        'Được. Xin cho biết tên và số điện thoại của anh/chị.',
      ),
      you(
        zh(
          '我叫李明，电话是一三九八八六六七七二一。',
          'Wǒ jiào Lǐ Míng, diànhuà shì yāo sān jiǔ bā bā liù liù qī qī èr yāo.',
          'Tôi tên Lý Minh, số điện thoại là 139 8866 7721.',
        ),
        wrong(
          'meaning',
          '我叫李明，我二十岁。',
          'Wǒ jiào Lǐ Míng, wǒ èrshí suì.',
          'Tôi tên Lý Minh, tôi hai mươi tuổi.',
          'Nhân viên hỏi số điện thoại, không hỏi tuổi.',
        ),
        wrong(
          'polite',
          '我不告诉你。',
          'Wǒ bú gàosu nǐ.',
          'Tôi không nói cho chị.',
          'Đặt lịch khám cần tên và số điện thoại; từ chối như vậy là thiếu lịch sự.',
        ),
      ),
      other(
        '好的。明天上午十点，内科，对吗？',
        'Hǎo de. Míngtiān shàngwǔ shí diǎn, nèikē, duì ma?',
        'Vâng. Mười giờ sáng mai, khoa nội, đúng không ạ?',
      ),
      you(
        zh('对，谢谢您！', 'Duì, xièxie nín!', 'Đúng ạ, cảm ơn chị!'),
        wrong(
          'meaning',
          '不对，是下午。',
          'Bú duì, shì xiàwǔ.',
          'Không đúng, là buổi chiều.',
          'Bạn đã chọn mười giờ sáng; nhân viên nhắc lại đúng rồi.',
        ),
        wrong(
          'context',
          '对，再见医生！',
          'Duì, zàijiàn yīshēng!',
          'Đúng, tạm biệt bác sĩ!',
          'Người nghe điện thoại là nhân viên bệnh viện, không phải bác sĩ; hãy xác nhận và cảm ơn.',
        ),
      ),
    ],
    words: [
      zh('医院', 'yīyuàn', 'bệnh viện'),
      zh('预约', 'yùyuē', 'đặt lịch hẹn'),
      zh('看病', 'kàn bìng', 'khám bệnh'),
      zh('不舒服', 'bù shūfu', 'khó chịu, không khỏe'),
      zh('嗓子', 'sǎngzi', 'họng'),
      zh('疼', 'téng', 'đau'),
      zh('告诉', 'gàosu', 'cho biết, nói với'),
      zh('内科', 'nèikē', 'khoa nội'),
    ],
  },

  'benh-vien-2': {
    context: 'Bạn bị sốt và đau đầu, hôm nay vào phòng khám gặp bác sĩ.',
    lines: [
      other(
        '请坐。你哪儿不舒服？',
        'Qǐng zuò. Nǐ nǎr bù shūfu?',
        'Mời ngồi. Anh/chị khó chịu ở đâu?',
      ),
      you(
        zh(
          '我头疼，还有点儿发烧。',
          'Wǒ tóu téng, hái yǒudiǎnr fāshāo.',
          'Tôi đau đầu, còn hơi sốt.',
        ),
        wrong(
          'meaning',
          '我头疼，还有点儿饿。',
          'Wǒ tóu téng, hái yǒudiǎnr è.',
          'Tôi đau đầu, còn hơi đói.',
          'Bạn bị sốt; đói không phải triệu chứng cần nói với bác sĩ.',
        ),
        wrong(
          'grammar',
          '我疼头，还有点儿发烧。',
          'Wǒ téng tóu, hái yǒudiǎnr fāshāo.',
          'Tôi đau đầu, còn hơi sốt.',
          'Tiếng Trung nói bộ phận cơ thể trước rồi mới nói "đau" (疼).',
        ),
      ),
      other('从什么时候开始的？', 'Cóng shénme shíhou kāishǐ de?', 'Bắt đầu từ khi nào?'),
      you(
        zh('从昨天晚上开始的。', 'Cóng zuótiān wǎnshang kāishǐ de.', 'Bắt đầu từ tối hôm qua.'),
        wrong(
          'meaning',
          '从明天晚上开始的。',
          'Cóng míngtiān wǎnshang kāishǐ de.',
          'Bắt đầu từ tối mai.',
          '明天 là ngày mai — chưa tới. Hãy nói từ hôm qua.',
        ),
        wrong(
          'meaning',
          '从医院开始的。',
          'Cóng yīyuàn kāishǐ de.',
          'Bắt đầu từ bệnh viện.',
          'Bác sĩ hỏi thời gian (khi nào), không hỏi ở đâu.',
        ),
      ),
      other('咳嗽吗？', 'Késou ma?', 'Có ho không?'),
      you(
        zh(
          '不咳嗽，就是头很疼。',
          'Bù késou, jiùshì tóu hěn téng.',
          'Không ho, chỉ là đầu đau lắm.',
        ),
        wrong(
          'context',
          '不咳嗽吗？',
          'Bù késou ma?',
          'Không ho à?',
          'Bác sĩ đang hỏi bạn; bạn cần trả lời chứ không hỏi lại.',
        ),
        wrong(
          'meaning',
          '我喜欢咳嗽。',
          'Wǒ xǐhuan késou.',
          'Tôi thích ho.',
          'Câu này nói bạn "thích ho". Hãy trả lời có ho hay không.',
        ),
      ),
      other(
        '你感冒了。要多休息，多喝水，再吃点儿药。',
        'Nǐ gǎnmào le. Yào duō xiūxi, duō hē shuǐ, zài chī diǎnr yào.',
        'Anh/chị bị cảm rồi. Cần nghỉ ngơi nhiều, uống nhiều nước, rồi uống thêm ít thuốc.',
      ),
      you(
        zh('这个药怎么吃？', 'Zhège yào zěnme chī?', 'Thuốc này uống thế nào?'),
        wrong(
          'meaning',
          '这个药好吃吗？',
          'Zhège yào hǎochī ma?',
          'Thuốc này có ngon không?',
          'Bạn cần biết cách uống thuốc, không hỏi thuốc có ngon không.',
        ),
        wrong(
          'context',
          '这个药多少钱？',
          'Zhège yào duōshao qián?',
          'Thuốc này bao nhiêu tiền?',
          'Giá thuốc bạn hỏi ở quầy thuốc; với bác sĩ hãy hỏi cách uống.',
        ),
      ),
      other(
        '一天三次，一次两片，饭后吃。',
        'Yì tiān sān cì, yí cì liǎng piàn, fàn hòu chī.',
        'Một ngày ba lần, mỗi lần hai viên, uống sau bữa ăn.',
      ),
      you(
        zh('好的，谢谢医生！', 'Hǎo de, xièxie yīshēng!', 'Vâng, cảm ơn bác sĩ!'),
        wrong(
          'meaning',
          '好的，一天吃三十片。',
          'Hǎo de, yì tiān chī sānshí piàn.',
          'Vâng, một ngày uống ba mươi viên.',
          'Bác sĩ dặn một ngày ba lần, mỗi lần hai viên — nhớ sai liều thuốc rất nguy hiểm.',
        ),
        wrong(
          'context',
          '不客气，医生！',
          'Bú kèqi, yīshēng!',
          'Không có gì, bác sĩ!',
          '不客气 dùng để đáp lời cảm ơn. Bác sĩ vừa khám cho bạn — hãy cảm ơn.',
        ),
      ),
    ],
    words: [
      zh('舒服', 'shūfu', 'dễ chịu, khỏe'),
      zh('头疼', 'tóu téng', 'đau đầu'),
      zh('发烧', 'fāshāo', 'sốt'),
      zh('咳嗽', 'késou', 'ho'),
      zh('感冒', 'gǎnmào', 'cảm'),
      zh('休息', 'xiūxi', 'nghỉ ngơi'),
      zh('药', 'yào', 'thuốc'),
      zh('次', 'cì', 'lần'),
      zh('片', 'piàn', 'viên (thuốc)'),
    ],
  },

  'benh-vien-3': {
    context: 'Bạn bị cảm nhẹ và ho, tới nhà thuốc ở tầng một để mua thuốc.',
    lines: [
      other(
        '你好，要买什么药？',
        'Nǐ hǎo, yào mǎi shénme yào?',
        'Chào bạn, bạn muốn mua thuốc gì?',
      ),
      you(
        zh('我感冒了，有点儿咳嗽。', 'Wǒ gǎnmào le, yǒudiǎnr késou.', 'Tôi bị cảm, hơi ho.'),
        wrong(
          'context',
          '我感冒了，我要买水果。',
          'Wǒ gǎnmào le, wǒ yào mǎi shuǐguǒ.',
          'Tôi bị cảm, tôi muốn mua hoa quả.',
          'Nhà thuốc bán thuốc; hãy nói triệu chứng để dược sĩ chọn thuốc.',
        ),
        wrong(
          'grammar',
          '我是感冒。',
          'Wǒ shì gǎnmào.',
          'Tôi là cảm.',
          'Muốn nói bị cảm, không dùng 是; dùng 感冒 làm động từ và thêm 了 ở sau.',
        ),
      ),
      other('发烧吗？', 'Fāshāo ma?', 'Có sốt không?'),
      you(
        zh('不发烧。', 'Bù fāshāo.', 'Không sốt.'),
        wrong(
          'context',
          '不发烧吗？',
          'Bù fāshāo ma?',
          'Không sốt à?',
          'Dược sĩ đang hỏi bạn; hãy trả lời, đừng hỏi lại.',
        ),
        wrong(
          'grammar',
          '很发烧。',
          'Hěn fāshāo.',
          'Rất sốt.',
          '发烧 là động từ, không đi với 很. Hãy trả lời có sốt hay không.',
        ),
      ),
      other('这个药不错，治咳嗽的。', 'Zhège yào búcuò, zhì késou de.', 'Thuốc này tốt, trị ho.'),
      you(
        zh('一天吃几次？', 'Yì tiān chī jǐ cì?', 'Một ngày uống mấy lần?'),
        wrong(
          'grammar',
          '一天吃几个？',
          'Yì tiān chī jǐ ge?',
          'Một ngày uống mấy cái?',
          'Hỏi số lần làm gì dùng 次, không dùng 个.',
        ),
        wrong(
          'context',
          '一天睡几个小时？',
          'Yì tiān shuì jǐ ge xiǎoshí?',
          'Một ngày ngủ mấy tiếng?',
          'Bạn đang hỏi cách uống thuốc, không hỏi chuyện ngủ.',
        ),
      ),
      other(
        '一天三次，一次一片。',
        'Yì tiān sān cì, yí cì yí piàn.',
        'Một ngày ba lần, mỗi lần một viên.',
      ),
      you(
        zh('好的。多少钱？', 'Hǎo de. Duōshao qián?', 'Vâng. Bao nhiêu tiền?'),
        wrong(
          'meaning',
          '好的。几点？',
          'Hǎo de. Jǐ diǎn?',
          'Vâng. Mấy giờ?',
          '几点 là hỏi giờ. Bạn muốn biết giá thuốc.',
        ),
        wrong(
          'polite',
          '好的。我不付钱。',
          'Hǎo de. Wǒ bú fù qián.',
          'Vâng. Tôi không trả tiền.',
          'Mua thuốc thì phải trả tiền; nói vậy là thiếu lịch sự.',
        ),
      ),
      other('二十八块。', 'Èrshíbā kuài.', 'Hai mươi tám tệ.'),
      you(
        zh('给你钱，谢谢！', 'Gěi nǐ qián, xièxie!', 'Gửi chị tiền, cảm ơn!'),
        wrong(
          'context',
          '不客气！',
          'Bú kèqi!',
          'Không có gì!',
          '不客气 là câu đáp lời cảm ơn. Hãy đưa tiền và cảm ơn dược sĩ.',
        ),
        wrong(
          'meaning',
          '给你二十八片。',
          'Gěi nǐ èrshíbā piàn.',
          'Gửi chị hai mươi tám viên.',
          '片 là viên thuốc; trả tiền thì nói số tiền (块).',
        ),
      ),
    ],
    words: [
      zh('药', 'yào', 'thuốc'),
      zh('感冒', 'gǎnmào', 'cảm'),
      zh('有点儿', 'yǒudiǎnr', 'hơi, có chút'),
      zh('咳嗽', 'késou', 'ho'),
      zh('发烧', 'fāshāo', 'sốt'),
      zh('不错', 'búcuò', 'tốt, không tệ'),
      zh('治', 'zhì', 'chữa, trị'),
      zh('次', 'cì', 'lần'),
      zh('片', 'piàn', 'viên (thuốc)'),
    ],
  },
};

/** V26-58: the conversation of the topic (§7 "Mở đầu cuộc hội thoại"); branch k = situation benh-vien-k. */
export const CLINIC_VISIT: ConvVisit = {
  opener: convRole('Nhân viên bệnh viện', '工作人员', 'gōngzuò rényuán'),
  you: 'Người bệnh',
  context: 'Bạn vào sảnh bệnh viện và tới quầy hướng dẫn ở tầng một; nhà thuốc ở ngay cạnh sảnh.',
  opening: [
    zh(
      '您好！请问有什么可以帮您？',
      'Nín hǎo! Qǐngwèn yǒu shénme kěyǐ bāng nín?',
      'Xin chào! Xin hỏi tôi có thể giúp gì ạ?',
    ),
  ],
  branches: [
    {
      choice: zh('我想预约看病。', 'Wǒ xiǎng yùyuē kàn bìng.', 'Tôi muốn đặt lịch khám.'),
      again: zh('我还想预约看病。', 'Wǒ hái xiǎng yùyuē kàn bìng.', 'Tôi còn muốn đặt lịch khám.'),
      transition: [],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh(
        '我不舒服，想看医生。',
        'Wǒ bù shūfu, xiǎng kàn yīshēng.',
        'Tôi thấy không khỏe, muốn gặp bác sĩ.',
      ),
      again: zh(
        '还有，我不舒服，想看医生。',
        'Hái yǒu, wǒ bù shūfu, xiǎng kàn yīshēng.',
        'Còn nữa, tôi thấy không khỏe, muốn gặp bác sĩ.',
      ),
      transition: [
        zh('医生在里边，请进。', 'Yīshēng zài lǐbian, qǐng jìn.', 'Bác sĩ ở bên trong, mời vào.'),
      ],
      more: zh('还有别的问题吗？', 'Hái yǒu biéde wèntí ma?', 'Còn vấn đề gì khác không?'),
      closing: [
        zh('不客气，多休息！', 'Bú kèqi, duō xiūxi!', 'Không có gì, nhớ nghỉ ngơi nhiều nhé!'),
      ],
    },
    {
      choice: zh('我想买药。', 'Wǒ xiǎng mǎi yào.', 'Tôi muốn mua thuốc.'),
      again: zh('我还想买药。', 'Wǒ hái xiǎng mǎi yào.', 'Tôi còn muốn mua thuốc.'),
      transition: [zh('药店在一楼。', 'Yàodiàn zài yī lóu.', 'Nhà thuốc ở tầng một.')],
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
