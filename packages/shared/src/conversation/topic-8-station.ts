/** 022 topic 8 — Ga tàu & sân bay 火车站和机场 (spec §7 flows 8.1 – 8.3). */
import { convRole } from './catalogue.js';
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { other, wrong, you, zh } from './script-kit.js';

export const STATION: Record<string, ConvScript> = {
  'ga-tau-san-bay-1': {
    context: 'Bạn muốn đi tàu tới Thượng Hải vào ngày mai.',
    lines: [
      other('你好，去哪儿？', 'Nǐ hǎo, qù nǎr?', 'Chào bạn, đi đâu?'),
      you(
        zh(
          '我要一张明天去上海的票。',
          'Wǒ yào yì zhāng míngtiān qù Shànghǎi de piào.',
          'Tôi muốn một vé đi Thượng Hải ngày mai.',
        ),
        wrong(
          'meaning',
          '我要一张昨天去上海的票。',
          'Wǒ yào yì zhāng zuótiān qù Shànghǎi de piào.',
          'Tôi muốn một vé đi Thượng Hải hôm qua.',
          '昨天 là hôm qua; vé tàu phải là ngày mai.',
        ),
        wrong(
          'grammar',
          '我要一个明天去上海的票。',
          'Wǒ yào yí ge míngtiān qù Shànghǎi de piào.',
          'Tôi muốn một cái vé đi Thượng Hải ngày mai.',
          'Lượng từ của vé là 张, không dùng 个.',
        ),
      ),
      other('上午的还是下午的？', 'Shàngwǔ de háishi xiàwǔ de?', 'Buổi sáng hay buổi chiều?'),
      you(
        zh('上午的。', 'Shàngwǔ de.', 'Buổi sáng.'),
        wrong(
          'meaning',
          '晚上的饭。',
          'Wǎnshang de fàn.',
          'Bữa tối.',
          'Nhân viên hỏi chuyến tàu buổi sáng hay chiều, không hỏi về bữa ăn.',
        ),
        wrong(
          'context',
          '上午的吗？',
          'Shàngwǔ de ma?',
          'Buổi sáng à?',
          'Nhân viên hỏi bạn; hãy trả lời chọn chuyến, đừng hỏi lại.',
        ),
      ),
      other(
        '好的。要一等座还是二等座？',
        'Hǎo de. Yào yīděngzuò háishi èrděngzuò?',
        'Vâng. Ghế hạng nhất hay hạng hai?',
      ),
      you(
        zh('二等座，谢谢。', 'Èrděngzuò, xièxie.', 'Hạng hai, cảm ơn.'),
        wrong(
          'grammar',
          '两等座，谢谢。',
          'Liǎngděngzuò, xièxie.',
          'Hạng hai, cảm ơn.',
          'Hạng ghế là số thứ tự, nói 二, không nói 两.',
        ),
        wrong(
          'meaning',
          '一个人，谢谢。',
          'Yí ge rén, xièxie.',
          'Một người, cảm ơn.',
          'Nhân viên hỏi bạn chọn hạng ghế nào, không hỏi số người.',
        ),
      ),
      other('请给我您的护照。', 'Qǐng gěi wǒ nín de hùzhào.', 'Xin cho tôi hộ chiếu của anh/chị.'),
      you(
        zh('给你。多少钱？', 'Gěi nǐ. Duōshao qián?', 'Gửi chị. Bao nhiêu tiền?'),
        wrong(
          'context',
          '我没有护照，你有吗？',
          'Wǒ méiyǒu hùzhào, nǐ yǒu ma?',
          'Tôi không có hộ chiếu, chị có không?',
          'Mua vé tàu ở Trung Quốc cần hộ chiếu của bạn; hãy đưa hộ chiếu và hỏi giá.',
        ),
        wrong(
          'context',
          '给你。你几岁？',
          'Gěi nǐ. Nǐ jǐ suì?',
          'Gửi chị. Chị mấy tuổi?',
          'Hỏi tuổi người bán vé là không hợp; hãy hỏi giá vé.',
        ),
      ),
      other('五百五十三块。', 'Wǔbǎi wǔshísān kuài.', 'Năm trăm năm mươi ba tệ.'),
      you(
        zh('火车几点开？', 'Huǒchē jǐ diǎn kāi?', 'Tàu mấy giờ chạy?'),
        wrong(
          'meaning',
          '火车几点吃饭？',
          'Huǒchē jǐ diǎn chī fàn?',
          'Tàu mấy giờ ăn cơm?',
          'Tàu thì chạy (开), không ăn cơm.',
        ),
        wrong(
          'context',
          '火车多少钱？',
          'Huǒchē duōshao qián?',
          'Tàu bao nhiêu tiền?',
          'Giá vé nhân viên vừa nói rồi; hãy hỏi giờ tàu chạy.',
        ),
        'Trả tiền xong. Hỏi mấy giờ tàu chạy.',
      ),
      other(
        '上午九点十分开，请提前半个小时到。',
        'Shàngwǔ jiǔ diǎn shí fēn kāi, qǐng tíqián bàn ge xiǎoshí dào.',
        '9 giờ 10 sáng tàu chạy, xin tới sớm nửa tiếng.',
      ),
    ],
    words: [
      zh('张', 'zhāng', 'lượng từ (vé, giấy)'),
      zh('票', 'piào', 'vé'),
      zh('上海', 'Shànghǎi', 'Thượng Hải'),
      zh('上午', 'shàngwǔ', 'buổi sáng'),
      zh('一等座', 'yīděngzuò', 'ghế hạng nhất'),
      zh('二等座', 'èrděngzuò', 'ghế hạng hai'),
      zh('护照', 'hùzhào', 'hộ chiếu'),
      zh('火车', 'huǒchē', 'tàu hỏa'),
      zh('开', 'kāi', 'chạy (tàu, xe)'),
      zh('提前', 'tíqián', 'trước, sớm hơn'),
    ],
  },

  'ga-tau-san-bay-2': {
    context: 'Bạn sắp bay về Hà Nội và tới quầy làm thủ tục của sân bay.',
    lines: [
      other(
        '您好，请给我您的护照和机票。',
        'Nín hǎo, qǐng gěi wǒ nín de hùzhào hé jīpiào.',
        'Xin chào, xin cho tôi hộ chiếu và vé máy bay.',
      ),
      you(
        zh(
          '好的，这是我的护照和机票。',
          'Hǎo de, zhè shì wǒ de hùzhào hé jīpiào.',
          'Vâng, đây là hộ chiếu và vé máy bay của tôi.',
        ),
        wrong(
          'meaning',
          '这是我的火车票。',
          'Zhè shì wǒ de huǒchēpiào.',
          'Đây là vé tàu hỏa của tôi.',
          'Bạn đang ở sân bay; cần vé máy bay (机票), không phải vé tàu.',
        ),
        wrong(
          'polite',
          '我没带，你找吧。',
          'Wǒ méi dài, nǐ zhǎo ba.',
          'Tôi không mang, chị tự tìm đi.',
          'Đưa giấy tờ là việc của bạn; bảo nhân viên tự tìm là thiếu lịch sự.',
        ),
      ),
      other(
        '您想坐靠窗还是靠过道的座位？',
        'Nín xiǎng zuò kào chuāng háishi kào guòdào de zuòwèi?',
        'Anh/chị muốn ngồi cạnh cửa sổ hay cạnh lối đi?',
      ),
      you(
        zh('靠窗的，谢谢。', 'Kào chuāng de, xièxie.', 'Cạnh cửa sổ, cảm ơn.'),
        wrong(
          'meaning',
          '靠门的，谢谢。',
          'Kào mén de, xièxie.',
          'Cạnh cửa ra vào, cảm ơn.',
          'Nhân viên hỏi cửa sổ (窗) hay lối đi (过道); không có ghế cạnh cửa ra vào để chọn.',
        ),
        wrong(
          'context',
          '我想站着。',
          'Wǒ xiǎng zhànzhe.',
          'Tôi muốn đứng.',
          'Trên máy bay ai cũng có ghế ngồi; hãy chọn một trong hai chỗ.',
        ),
      ),
      other(
        '好的。有行李要托运吗？',
        'Hǎo de. Yǒu xíngli yào tuōyùn ma?',
        'Vâng. Có hành lý cần ký gửi không?',
      ),
      you(
        zh('有一个行李箱。', 'Yǒu yí ge xínglixiāng.', 'Có một chiếc vali.'),
        wrong(
          'meaning',
          '有一个朋友。',
          'Yǒu yí ge péngyou.',
          'Có một người bạn.',
          'Nhân viên hỏi hành lý ký gửi, không hỏi bạn đi cùng ai.',
        ),
        wrong(
          'context',
          '有一个行李箱吗？',
          'Yǒu yí ge xínglixiāng ma?',
          'Có một chiếc vali à?',
          'Nhân viên đang hỏi bạn; hãy trả lời, đừng hỏi lại.',
        ),
      ),
      other('请把箱子放在这里。', 'Qǐng bǎ xiāngzi fàng zài zhèlǐ.', 'Xin đặt vali lên đây.'),
      you(
        zh(
          '好的。请问在几号登机口登机？',
          'Hǎo de. Qǐngwèn zài jǐ hào dēngjīkǒu dēngjī?',
          'Vâng. Xin hỏi lên máy bay ở cửa số mấy?',
        ),
        wrong(
          'meaning',
          '好的。请问在几号房间？',
          'Hǎo de. Qǐngwèn zài jǐ hào fángjiān?',
          'Vâng. Xin hỏi ở phòng số mấy?',
          'Bạn không ở khách sạn; hãy hỏi số cửa lên máy bay.',
        ),
        wrong(
          'context',
          '好的。请问厕所在几楼？',
          'Hǎo de. Qǐngwèn cèsuǒ zài jǐ lóu?',
          'Vâng. Xin hỏi nhà vệ sinh ở tầng mấy?',
          'Đây không phải việc cần hỏi ở quầy làm thủ tục; hãy hỏi cửa lên máy bay.',
        ),
        'Đặt vali lên cân xong, hỏi cửa lên máy bay số mấy.',
      ),
      other(
        '在十八号登机口，十一点半开始登机。',
        'Zài shíbā hào dēngjīkǒu, shíyī diǎn bàn kāishǐ dēngjī.',
        'Ở cửa số 18, 11 giờ rưỡi bắt đầu lên máy bay.',
      ),
      you(
        zh('好的，谢谢您！', 'Hǎo de, xièxie nín!', 'Vâng, cảm ơn chị!'),
        wrong(
          'context',
          '十八号？我不去。',
          'Shíbā hào? Wǒ bú qù.',
          'Số 18? Tôi không đi.',
          'Bạn không chọn được cửa lên máy bay; hãy cảm ơn nhân viên.',
        ),
        wrong(
          'context',
          '欢迎光临！',
          'Huānyíng guānglín!',
          'Chào mừng quý khách!',
          'Đây là câu nhân viên chào khách; bạn hãy cảm ơn.',
        ),
      ),
    ],
    words: [
      zh('机票', 'jīpiào', 'vé máy bay'),
      zh('靠', 'kào', 'sát, cạnh'),
      zh('窗', 'chuāng', 'cửa sổ'),
      zh('过道', 'guòdào', 'lối đi'),
      zh('行李', 'xíngli', 'hành lý'),
      zh('托运', 'tuōyùn', 'ký gửi'),
      zh('行李箱', 'xínglixiāng', 'vali'),
      zh('箱子', 'xiāngzi', 'thùng, vali'),
      zh('登机口', 'dēngjīkǒu', 'cửa lên máy bay'),
      zh('登机', 'dēngjī', 'lên máy bay'),
    ],
  },

  'ga-tau-san-bay-3': {
    context:
      'Đã quá giờ tàu chạy mà tàu đi Thượng Hải của bạn vẫn chưa tới. Bạn hỏi nhân viên ở cửa soát vé.',
    lines: [
      other(
        '对不起，火车晚点了，要晚一个小时。',
        'Duìbuqǐ, huǒchē wǎndiǎn le, yào wǎn yí ge xiǎoshí.',
        'Xin lỗi, tàu bị trễ, sẽ muộn một tiếng.',
      ),
      you(
        zh('那现在几点开车？', 'Nà xiànzài jǐ diǎn kāi chē?', 'Vậy bây giờ mấy giờ tàu chạy?'),
        wrong(
          'meaning',
          '那现在几点了？',
          'Nà xiànzài jǐ diǎn le?',
          'Vậy bây giờ là mấy giờ?',
          'Câu này hỏi giờ hiện tại; bạn cần biết giờ tàu chạy mới.',
        ),
        wrong(
          'context',
          '一个小时？太好了！',
          'Yí ge xiǎoshí? Tài hǎo le!',
          'Một tiếng à? Tốt quá!',
          'Tàu trễ không phải tin vui; hãy hỏi giờ tàu chạy mới.',
        ),
      ),
      other('下午三点半开车。', 'Xiàwǔ sān diǎn bàn kāi chē.', 'Ba giờ rưỡi chiều tàu chạy.'),
      you(
        zh(
          '我可以在哪儿等？附近有吃的吗？',
          'Wǒ kěyǐ zài nǎr děng? Fùjìn yǒu chī de ma?',
          'Tôi có thể đợi ở đâu? Gần đây có đồ ăn không?',
        ),
        wrong(
          'context',
          '我可以在哪儿睡觉？',
          'Wǒ kěyǐ zài nǎr shuìjiào?',
          'Tôi có thể ngủ ở đâu?',
          'Tàu chỉ trễ một tiếng, không cần chỗ ngủ; hãy hỏi chỗ ngồi chờ và chỗ ăn.',
        ),
        wrong(
          'context',
          '我可以在火车上吃饭吗？',
          'Wǒ kěyǐ zài huǒchē shang chī fàn ma?',
          'Tôi có thể ăn trên tàu không?',
          'Tàu còn chưa tới; bạn cần chỗ chờ và chỗ ăn ở ga.',
        ),
      ),
      other(
        '那边有候车室，二楼有饭馆和超市。',
        'Nàbiān yǒu hòuchēshì, èr lóu yǒu fànguǎn hé chāoshì.',
        'Đằng kia có phòng chờ, tầng hai có quán ăn và siêu thị.',
      ),
      you(
        zh('我的票要不要换？', 'Wǒ de piào yào bu yào huàn?', 'Vé của tôi có cần đổi không?'),
        wrong(
          'meaning',
          '我的票要不要吃？',
          'Wǒ de piào yào bu yào chī?',
          'Vé của tôi có cần ăn không?',
          'Vé không ăn được! Hãy hỏi có cần đổi (换) vé không.',
        ),
        wrong(
          'grammar',
          '我的票要不要吗？',
          'Wǒ de piào yào bu yào ma?',
          'Vé của tôi có cần không à?',
          'Câu hỏi "A 不 A" (要不要) đã là câu hỏi, không thêm 吗; và còn thiếu việc cần làm với vé.',
        ),
        'Hỏi có cần đổi vé không.',
      ),
      other(
        '不用换，还是这张票。',
        'Bú yòng huàn, háishi zhè zhāng piào.',
        'Không cần đổi, vẫn dùng vé này.',
      ),
      you(
        zh('好的，明白了，谢谢！', 'Hǎo de, míngbai le, xièxie!', 'Vâng, tôi hiểu rồi, cảm ơn!'),
        wrong(
          'meaning',
          '好的，我去买新票。',
          'Hǎo de, wǒ qù mǎi xīn piào.',
          'Vâng, tôi đi mua vé mới.',
          'Nhân viên nói không cần đổi vé; mua vé mới là lãng phí.',
        ),
        wrong(
          'context',
          '不客气！',
          'Bú kèqi!',
          'Không có gì!',
          '不客气 dùng để đáp lời cảm ơn; nhân viên đã giúp bạn, hãy cảm ơn.',
        ),
      ),
      other(
        '不客气，到时候请注意听广播。',
        'Bú kèqi, dào shíhou qǐng zhùyì tīng guǎngbō.',
        'Không có gì, tới giờ xin chú ý nghe loa thông báo.',
      ),
    ],
    words: [
      zh('为什么', 'wèi shénme', 'tại sao'),
      zh('晚点', 'wǎndiǎn', 'trễ giờ (tàu, xe)'),
      zh('开车', 'kāi chē', 'chạy (tàu, xe)'),
      zh('附近', 'fùjìn', 'gần đây'),
      zh('候车室', 'hòuchēshì', 'phòng chờ tàu'),
      zh('饭馆', 'fànguǎn', 'quán ăn'),
      zh('换', 'huàn', 'đổi'),
      zh('明白', 'míngbai', 'hiểu'),
      zh('注意', 'zhùyì', 'chú ý'),
      zh('广播', 'guǎngbō', 'loa thông báo'),
    ],
  },
};

/** V26-58: the conversation of the topic (§7 "Mở đầu cuộc hội thoại"); branch k = situation ga-tau-san-bay-k. */
export const STATION_VISIT: ConvVisit = {
  opener: convRole('Nhân viên hướng dẫn', '工作人员', 'gōngzuò rényuán'),
  you: 'Hành khách',
  context: 'Bạn kéo vali vào sảnh và tới quầy hướng dẫn, nơi có bảng giờ tàu và giờ bay.',
  opening: [
    zh(
      '您好！请问有什么可以帮您？',
      'Nín hǎo! Qǐngwèn yǒu shénme kěyǐ bāng nín?',
      'Xin chào! Xin hỏi tôi có thể giúp gì ạ?',
    ),
  ],
  branches: [
    {
      choice: zh('我想买火车票。', 'Wǒ xiǎng mǎi huǒchēpiào.', 'Tôi muốn mua vé tàu.'),
      again: zh('我还想买火车票。', 'Wǒ hái xiǎng mǎi huǒchēpiào.', 'Tôi còn muốn mua vé tàu.'),
      transition: [
        zh(
          '买火车票请去售票处。',
          'Mǎi huǒchēpiào qǐng qù shòupiàochù.',
          'Mua vé tàu xin mời tới phòng bán vé.',
        ),
      ],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh(
        '我要办登机手续。',
        'Wǒ yào bàn dēngjī shǒuxù.',
        'Tôi muốn làm thủ tục lên máy bay.',
      ),
      again: zh(
        '我还要办登机手续。',
        'Wǒ hái yào bàn dēngjī shǒuxù.',
        'Tôi còn muốn làm thủ tục lên máy bay.',
      ),
      transition: [
        zh(
          '办登机手续请去那边的柜台。',
          'Bàn dēngjī shǒuxù qǐng qù nàbian de guìtái.',
          'Làm thủ tục lên máy bay xin mời tới quầy đằng kia.',
        ),
      ],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [
        zh('不客气，一路平安！', "Bú kèqi, yílù píng'ān!", 'Không có gì, chúc thượng lộ bình an!'),
      ],
    },
    {
      choice: zh(
        '我的火车怎么还没来？',
        'Wǒ de huǒchē zěnme hái méi lái?',
        'Sao tàu của tôi vẫn chưa tới?',
      ),
      again: zh(
        '还有，我的火车怎么还没来？',
        'Hái yǒu, wǒ de huǒchē zěnme hái méi lái?',
        'Còn nữa, sao tàu của tôi vẫn chưa tới?',
      ),
      transition: [
        zh(
          '您可以问站台的工作人员。',
          'Nín kěyǐ wèn zhàntái de gōngzuò rényuán.',
          'Anh/chị có thể hỏi nhân viên ở sân ga.',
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
  words: [
    zh('一路平安', "yílù píng'ān", 'thượng lộ bình an'),
    zh('别的', 'biéde', 'khác, cái khác'),
  ],
};
