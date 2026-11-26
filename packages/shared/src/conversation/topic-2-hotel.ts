/** 022 topic 2 — Khách sạn 酒店 (spec §7 flows 2.1 – 2.3). */
import { convRole } from './catalogue.js';
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { other, wrong, you, zh } from './script-kit.js';

export const HOTEL: Record<string, ConvScript> = {
  'khach-san-1': {
    context:
      'Bạn vừa tới một khách sạn ở Bắc Kinh vào buổi chiều. Bạn đã đặt phòng trên mạng với tên Lý Minh.',
    lines: [
      other(
        '好的。请问您订房间了吗？',
        'Hǎo de. Qǐngwèn nín dìng fángjiān le ma?',
        'Vâng. Xin hỏi anh/chị đã đặt phòng chưa ạ?',
      ),
      you(
        zh('订了，我叫李明。', 'Dìng le, wǒ jiào Lǐ Míng.', 'Đặt rồi, tôi tên là Lý Minh.'),
        wrong(
          'meaning',
          '没有，我想买一个房间。',
          'Méiyǒu, wǒ xiǎng mǎi yí ge fángjiān.',
          'Chưa, tôi muốn mua một căn phòng.',
          'Bạn đã đặt phòng trên mạng; và ở khách sạn người ta đặt phòng để ở, không mua phòng.',
        ),
        wrong(
          'context',
          '我叫李明，你叫什么？',
          'Wǒ jiào Lǐ Míng, nǐ jiào shénme?',
          'Tôi tên Lý Minh, chị tên gì?',
          'Lễ tân hỏi bạn đã đặt phòng chưa — hãy trả lời đã đặt và nói tên, không cần hỏi tên lễ tân.',
        ),
      ),
      other(
        '好的，请给我您的护照。',
        'Hǎo de, qǐng gěi wǒ nín de hùzhào.',
        'Vâng, xin cho tôi hộ chiếu của anh/chị.',
      ),
      you(
        zh(
          '好的，这是我的护照。',
          'Hǎo de, zhè shì wǒ de hùzhào.',
          'Vâng, đây là hộ chiếu của tôi.',
        ),
        wrong(
          'meaning',
          '这是我的手机。',
          'Zhè shì wǒ de shǒujī.',
          'Đây là điện thoại của tôi.',
          'Lễ tân cần hộ chiếu để làm thủ tục, không phải điện thoại.',
        ),
        wrong(
          'polite',
          '我不给你。',
          'Wǒ bù gěi nǐ.',
          'Tôi không đưa chị.',
          'Nhận phòng khách sạn cần đưa hộ chiếu; từ chối cộc lốc như vậy là thiếu lịch sự.',
        ),
      ),
      other(
        '谢谢。您的房间是八一六。',
        'Xièxie. Nín de fángjiān shì bā yāo liù.',
        'Cảm ơn. Phòng của anh/chị là phòng 816.',
      ),
      you(
        zh(
          '房间在几楼？电梯在哪儿？',
          'Fángjiān zài jǐ lóu? Diàntī zài nǎr?',
          'Phòng ở tầng mấy? Thang máy ở đâu?',
        ),
        wrong(
          'context',
          '房间多少钱一个月？',
          'Fángjiān duōshao qián yí ge yuè?',
          'Phòng bao nhiêu tiền một tháng?',
          'Bạn đã đặt phòng rồi và chỉ ở vài ngày. Hãy hỏi phòng ở tầng mấy và thang máy ở đâu.',
        ),
        wrong(
          'grammar',
          '房间是几楼吗？',
          'Fángjiān shì jǐ lóu ma?',
          'Phòng là tầng mấy à?',
          'Câu đã có từ để hỏi 几 thì không thêm 吗 ở cuối câu.',
        ),
      ),
      other(
        '在八楼。电梯在那边，左边。',
        'Zài bā lóu. Diàntī zài nàbiān, zuǒbian.',
        'Ở tầng 8. Thang máy ở đằng kia, bên trái.',
      ),
      you(
        zh(
          '早饭几点开始？在哪儿吃？',
          'Zǎofàn jǐ diǎn kāishǐ? Zài nǎr chī?',
          'Bữa sáng mấy giờ bắt đầu? Ăn ở đâu?',
        ),
        wrong(
          'meaning',
          '晚饭几点开始？在哪儿吃？',
          'Wǎnfàn jǐ diǎn kāishǐ? Zài nǎr chī?',
          'Bữa tối mấy giờ bắt đầu? Ăn ở đâu?',
          'Bạn muốn hỏi bữa sáng, không phải bữa tối (晚饭).',
        ),
        wrong(
          'context',
          '我几点起床？',
          'Wǒ jǐ diǎn qǐchuáng?',
          'Tôi mấy giờ ngủ dậy?',
          'Giờ bạn ngủ dậy là việc của bạn — hãy hỏi lễ tân giờ ăn sáng và chỗ ăn.',
        ),
        'Hỏi giờ ăn sáng và chỗ ăn sáng.',
      ),
      other(
        '早上七点到十点，在二楼餐厅。这是您的房卡。',
        'Zǎoshang qī diǎn dào shí diǎn, zài èr lóu cāntīng. Zhè shì nín de fángkǎ.',
        'Từ 7 giờ đến 10 giờ sáng, ở nhà hàng tầng 2. Đây là thẻ phòng của anh/chị.',
      ),
      you(
        zh('好的，谢谢！', 'Hǎo de, xièxie!', 'Vâng, cảm ơn!'),
        wrong(
          'context',
          '不用谢。',
          'Bú yòng xiè.',
          'Không cần cảm ơn.',
          'Câu này dùng để đáp lời cảm ơn. Lễ tân vừa đưa thẻ phòng cho bạn — hãy cảm ơn.',
        ),
        wrong(
          'meaning',
          '给我钱。',
          'Gěi wǒ qián.',
          'Đưa tiền cho tôi.',
          'Lễ tân đưa thẻ phòng, không phải tiền. Hãy nhận thẻ và cảm ơn.',
        ),
      ),
    ],
    words: [
      zh('订', 'dìng', 'đặt (phòng, vé)'),
      zh('房间', 'fángjiān', 'phòng'),
      zh('护照', 'hùzhào', 'hộ chiếu'),
      zh('楼', 'lóu', 'tầng, tòa nhà'),
      zh('电梯', 'diàntī', 'thang máy'),
      zh('早饭', 'zǎofàn', 'bữa sáng'),
      zh('餐厅', 'cāntīng', 'nhà hàng, phòng ăn'),
      zh('房卡', 'fángkǎ', 'thẻ phòng'),
    ],
  },

  'khach-san-2': {
    context:
      'Tối hôm đó trong phòng của bạn rất nóng. Bạn xuống quầy lễ tân để báo phòng có vấn đề.',
    lines: [
      other(
        '对不起！请问您住哪个房间？',
        'Duìbuqǐ! Qǐngwèn nín zhù nǎge fángjiān?',
        'Xin lỗi anh/chị! Xin hỏi anh/chị ở phòng nào ạ?',
      ),
      you(
        zh('我是八一六房间的。', 'Wǒ shì bā yāo liù fángjiān de.', 'Tôi ở phòng 816.'),
        wrong(
          'grammar',
          '我是八一六。',
          'Wǒ shì bā yāo liù.',
          'Tôi là 816.',
          'Bạn không "là" con số. Hãy nói bạn ở phòng nào: thêm 房间 … 的 sau số phòng.',
        ),
        wrong(
          'context',
          '我想订房间。',
          'Wǒ xiǎng dìng fángjiān.',
          'Tôi muốn đặt phòng.',
          'Bạn đang ở khách sạn rồi; hãy cho lễ tân biết số phòng của bạn.',
        ),
      ),
      other(
        '好的。房间有什么问题？',
        'Hǎo de. Fángjiān yǒu shénme wèntí?',
        'Vâng. Phòng có vấn đề gì ạ?',
      ),
      you(
        zh(
          '房间的空调坏了，太热了。',
          'Fángjiān de kōngtiáo huài le, tài rè le.',
          'Điều hòa trong phòng hỏng rồi, nóng quá.',
        ),
        wrong(
          'meaning',
          '房间的空调太好了。',
          'Fángjiān de kōngtiáo tài hǎo le.',
          'Điều hòa trong phòng tốt quá.',
          'Bạn xuống quầy vì điều hòa không chạy, không phải để khen.',
        ),
        wrong(
          'meaning',
          '房间太冷了。',
          'Fángjiān tài lěng le.',
          'Phòng lạnh quá.',
          'Phòng của bạn đang rất nóng vì điều hòa hỏng — nói lạnh là sai ý.',
        ),
      ),
      other(
        '对不起！十分钟以后有人上去给您修。',
        'Duìbuqǐ! Shí fēnzhōng yǐhòu yǒu rén shàngqu gěi nín xiū.',
        'Xin lỗi anh/chị! Mười phút nữa sẽ có người lên sửa cho anh/chị.',
      ),
      you(
        zh('好的，没问题。', 'Hǎo de, méi wèntí.', 'Vâng, không vấn đề gì.'),
        wrong(
          'polite',
          '十分钟太长了，我不要。',
          'Shí fēnzhōng tài cháng le, wǒ bú yào.',
          'Mười phút lâu quá, tôi không muốn.',
          'Lễ tân đã hẹn sửa trong 10 phút; từ chối thẳng như vậy thiếu lịch sự và không giải quyết được gì.',
        ),
        wrong(
          'meaning',
          '好的，我十分钟以后去。',
          'Hǎo de, wǒ shí fēnzhōng yǐhòu qù.',
          'Vâng, mười phút nữa tôi đi.',
          'Người sửa sẽ lên phòng bạn; bạn không cần đi đâu cả.',
        ),
      ),
      you(
        zh(
          '还有，能再给我两条毛巾吗？',
          'Háiyǒu, néng zài gěi wǒ liǎng tiáo máojīn ma?',
          'Còn nữa, có thể cho tôi thêm hai cái khăn tắm không?',
        ),
        wrong(
          'grammar',
          '能再给我两个毛巾吗？',
          'Néng zài gěi wǒ liǎng ge máojīn ma?',
          'Có thể cho tôi thêm hai cái khăn không?',
          'Lượng từ của khăn là 条, không dùng 个.',
        ),
        wrong(
          'meaning',
          '能再给我两瓶水吗？',
          'Néng zài gěi wǒ liǎng píng shuǐ ma?',
          'Có thể cho tôi thêm hai chai nước không?',
          'Bạn cần khăn tắm (毛巾), không phải nước.',
        ),
        'Xin thêm hai cái khăn tắm.',
      ),
      other(
        '好的，一会儿一起送上去。',
        'Hǎo de, yíhuìr yìqǐ sòng shàngqu.',
        'Vâng, lát nữa sẽ mang lên cùng lúc.',
      ),
      you(
        zh(
          '请问，无线网的密码是多少？',
          'Qǐngwèn, wúxiànwǎng de mìmǎ shì duōshao?',
          'Xin hỏi, mật khẩu Wi-Fi là gì?',
        ),
        wrong(
          'context',
          '请问，你的电话是多少？',
          'Qǐngwèn, nǐ de diànhuà shì duōshao?',
          'Xin hỏi, số điện thoại của chị là bao nhiêu?',
          'Bạn cần mật khẩu Wi-Fi, không cần số điện thoại riêng của lễ tân.',
        ),
        wrong(
          'meaning',
          '请问，密码多少钱？',
          'Qǐngwèn, mìmǎ duōshao qián?',
          'Xin hỏi, mật khẩu bao nhiêu tiền?',
          '多少钱 là hỏi giá tiền. Mật khẩu là một dãy số, không phải món hàng.',
        ),
        'Hỏi mật khẩu Wi-Fi.',
      ),
      other(
        '密码是房间号，八一六八一六。',
        'Mìmǎ shì fángjiān hào, bā yāo liù bā yāo liù.',
        'Mật khẩu là số phòng, 816816.',
      ),
      you(
        zh('好的，太感谢了！', 'Hǎo de, tài gǎnxiè le!', 'Vâng, cảm ơn nhiều lắm!'),
        wrong(
          'context',
          '好的，再说吧。',
          'Hǎo de, zài shuō ba.',
          'Ừ, để sau tính.',
          'Lễ tân đã giúp bạn mọi việc — hãy cảm ơn, không phải hẹn để sau.',
        ),
        wrong(
          'context',
          '没关系，再见。',
          'Méi guānxi, zàijiàn.',
          'Không sao, tạm biệt.',
          '没关系 dùng để đáp lời xin lỗi; ở đây hãy cảm ơn lễ tân.',
        ),
      ),
    ],
    words: [
      zh('前台', 'qiántái', 'quầy lễ tân'),
      zh('空调', 'kōngtiáo', 'điều hòa'),
      zh('坏', 'huài', 'hỏng'),
      zh('修', 'xiū', 'sửa'),
      zh('条', 'tiáo', 'lượng từ (khăn, đường…)'),
      zh('毛巾', 'máojīn', 'khăn'),
      zh('无线网', 'wúxiànwǎng', 'Wi-Fi, mạng không dây'),
      zh('密码', 'mìmǎ', 'mật khẩu'),
      zh('感谢', 'gǎnxiè', 'cảm ơn'),
    ],
  },

  'khach-san-3': {
    context: 'Hai ngày sau, bạn xuống quầy để trả phòng. Chuyến bay của bạn lúc 6 giờ tối.',
    lines: [
      other(
        '好的。请问您住哪个房间？',
        'Hǎo de. Qǐngwèn nín zhù nǎge fángjiān?',
        'Vâng. Xin hỏi anh/chị ở phòng nào ạ?',
      ),
      you(
        zh('八一六房间。', 'Bā yāo liù fángjiān.', 'Phòng 816.'),
        wrong(
          'grammar',
          '我是八一六。',
          'Wǒ shì bā yāo liù.',
          'Tôi là 816.',
          'Bạn không "là" con số. Hãy nói số phòng: số + 房间.',
        ),
        wrong(
          'context',
          '我想订一个房间。',
          'Wǒ xiǎng dìng yí ge fángjiān.',
          'Tôi muốn đặt một phòng.',
          'Bạn đang trả phòng, không đặt phòng mới. Hãy nói số phòng của bạn.',
        ),
      ),
      other(
        '好的。请问您用了房间里的饮料吗？',
        'Hǎo de. Qǐngwèn nín yòng le fángjiān lǐ de yǐnliào ma?',
        'Vâng. Xin hỏi anh/chị có dùng đồ uống trong phòng không?',
      ),
      you(
        zh('我喝了两瓶水。', 'Wǒ hē le liǎng píng shuǐ.', 'Tôi đã uống hai chai nước.'),
        wrong(
          'meaning',
          '我喝了两瓶水吗？',
          'Wǒ hē le liǎng píng shuǐ ma?',
          'Tôi đã uống hai chai nước à?',
          'Lễ tân hỏi bạn, bạn cần trả lời chứ không hỏi ngược lại.',
        ),
        wrong(
          'context',
          '我吃了很多菜。',
          'Wǒ chī le hěn duō cài.',
          'Tôi đã ăn nhiều món.',
          'Lễ tân hỏi về đồ uống trong phòng, không hỏi bạn ăn gì.',
        ),
      ),
      other(
        '好的，一共是一千零二十块。',
        'Hǎo de, yígòng shì yìqiān líng èrshí kuài.',
        'Vâng, tổng cộng là 1.020 tệ.',
      ),
      you(
        zh('好的，请给我发票。', 'Hǎo de, qǐng gěi wǒ fāpiào.', 'Vâng, cho tôi xin hóa đơn.'),
        wrong(
          'polite',
          '太贵了，我不付。',
          'Tài guì le, wǒ bú fù.',
          'Đắt quá, tôi không trả.',
          'Tiền phòng và đồ uống là đúng giá; từ chối trả như vậy thiếu lịch sự.',
        ),
        wrong(
          'meaning',
          '好的，请给我菜单。',
          'Hǎo de, qǐng gěi wǒ càidān.',
          'Vâng, cho tôi xin thực đơn.',
          '菜单 là thực đơn. Khi trả tiền phòng bạn cần một tờ giấy khác.',
        ),
      ),
      other('这是您的发票。', 'Zhè shì nín de fāpiào.', 'Đây là hóa đơn của anh/chị.'),
      you(
        zh(
          '我可以把行李放在这儿吗？下午三点来拿。',
          'Wǒ kěyǐ bǎ xíngli fàng zài zhèr ma? Xiàwǔ sān diǎn lái ná.',
          'Tôi có thể để hành lý ở đây không? 3 giờ chiều tôi tới lấy.',
        ),
        wrong(
          'context',
          '我可以把行李放在房间吗？下午三点来拿。',
          'Wǒ kěyǐ bǎ xíngli fàng zài fángjiān ma? Xiàwǔ sān diǎn lái ná.',
          'Tôi có thể để hành lý trong phòng không? 3 giờ chiều tôi tới lấy.',
          'Bạn đã trả phòng rồi nên không để đồ trong phòng được. Hãy nhờ gửi hành lý ở quầy.',
        ),
        wrong(
          'grammar',
          '我可以放行李在这儿吗？',
          'Wǒ kěyǐ fàng xíngli zài zhèr ma?',
          'Tôi có thể để hành lý ở đây không?',
          'Muốn nói để đồ ở đâu, hãy dùng 把 … 放在 …: đưa đồ vật lên trước động từ.',
        ),
        'Nhờ giữ hành lý tới 3 giờ chiều.',
      ),
      other(
        '当然可以。还有别的事吗？',
        'Dāngrán kěyǐ. Hái yǒu biéde shì ma?',
        'Tất nhiên là được. Anh/chị còn việc gì nữa không?',
      ),
      you(
        zh(
          '能帮我叫一辆出租车去机场吗？',
          'Néng bāng wǒ jiào yí liàng chūzūchē qù jīchǎng ma?',
          'Chị gọi giúp tôi một chiếc taxi ra sân bay được không?',
        ),
        wrong(
          'meaning',
          '能帮我叫一辆出租车去火车站吗？',
          'Néng bāng wǒ jiào yí liàng chūzūchē qù huǒchēzhàn ma?',
          'Chị gọi giúp tôi một chiếc taxi ra ga tàu được không?',
          'Bạn sắp bay về nên cần ra sân bay, không phải ga tàu.',
        ),
        wrong(
          'meaning',
          '能帮我买一辆出租车吗？',
          'Néng bāng wǒ mǎi yí liàng chūzūchē ma?',
          'Chị mua giúp tôi một chiếc taxi được không?',
          'Bạn muốn gọi (叫) một chiếc taxi, không phải mua xe.',
        ),
      ),
      other(
        '没问题，出租车十分钟以后到门口。',
        'Méi wèntí, chūzūchē shí fēnzhōng yǐhòu dào ménkǒu.',
        'Không vấn đề gì, mười phút nữa taxi sẽ tới cửa.',
      ),
    ],
    words: [
      zh('退房', 'tuìfáng', 'trả phòng'),
      zh('饮料', 'yǐnliào', 'đồ uống'),
      zh('瓶', 'píng', 'chai (lượng từ)'),
      zh('发票', 'fāpiào', 'hóa đơn'),
      zh('行李', 'xíngli', 'hành lý'),
      zh('把', 'bǎ', 'giới từ đưa đồ vật lên trước động từ'),
      zh('出租车', 'chūzūchē', 'taxi'),
      zh('机场', 'jīchǎng', 'sân bay'),
      zh('门口', 'ménkǒu', 'cửa ra vào'),
    ],
  },
};

/** V26-58: the conversation of the topic (§7 "Mở đầu cuộc hội thoại"); branch k = situation khach-san-k. */
export const HOTEL_VISIT: ConvVisit = {
  opener: convRole('Lễ tân', '前台', 'qiántái'),
  you: 'Khách',
  context: 'Bạn kéo vali vào sảnh khách sạn. Lễ tân ở quầy mỉm cười chào bạn.',
  opening: [
    zh(
      '您好！欢迎光临。请问有什么可以帮您？',
      'Nín hǎo! Huānyíng guānglín. Qǐngwèn yǒu shénme kěyǐ bāng nín?',
      'Xin chào! Chào mừng quý khách. Xin hỏi tôi có thể giúp gì ạ?',
    ),
  ],
  branches: [
    {
      choice: zh('我要办入住。', 'Wǒ yào bàn rùzhù.', 'Tôi muốn làm thủ tục nhận phòng.'),
      again: zh('我还要办入住。', 'Wǒ hái yào bàn rùzhù.', 'Tôi còn muốn làm thủ tục nhận phòng.'),
      transition: [],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh('我的房间有问题。', 'Wǒ de fángjiān yǒu wèntí.', 'Phòng của tôi có vấn đề.'),
      again: zh(
        '还有，我的房间有问题。',
        'Hái yǒu, wǒ de fángjiān yǒu wèntí.',
        'Còn nữa, phòng của tôi có vấn đề.',
      ),
      transition: [],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh('我想退房。', 'Wǒ xiǎng tuìfáng.', 'Tôi muốn trả phòng.'),
      again: zh('我还想退房。', 'Wǒ hái xiǎng tuìfáng.', 'Tôi còn muốn trả phòng nữa.'),
      transition: [],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [
        zh(
          '不客气，欢迎下次再来！',
          'Bú kèqi, huānyíng xià cì zài lái!',
          'Không có gì, mong lần sau anh/chị lại tới!',
        ),
      ],
    },
  ],
  leave: zh(
    '没有了，谢谢。再见！',
    'Méiyǒu le, xièxie. Zàijiàn!',
    'Không còn gì nữa, cảm ơn. Tạm biệt!',
  ),
  words: [
    zh('欢迎光临', 'huānyíng guānglín', 'chào mừng quý khách'),
    zh('别的', 'biéde', 'khác, cái khác'),
  ],
};
