/** 022 topic 7 — Ngân hàng & bưu điện 银行和邮局 (spec §7 flows 7.1 – 7.3). */
import { convRole } from './catalogue.js';
import type { ConvScript } from './rules.js';
import type { ConvVisit } from './visit.js';
import { other, wrong, you, zh } from './script-kit.js';

export const BANK_POST: Record<string, ConvScript> = {
  'ngan-hang-buu-dien-1': {
    context: 'Bạn mới tới Trung Quốc, trong ví chỉ có đô la Mỹ.',
    lines: [
      other('好的。您换什么钱？', 'Hǎo de. Nín huàn shénme qián?', 'Vâng. Anh/chị đổi tiền gì ạ?'),
      you(
        zh('美元换人民币。', 'Měiyuán huàn rénmínbì.', 'Đô la Mỹ đổi sang nhân dân tệ.'),
        wrong(
          'meaning',
          '我想换房间。',
          'Wǒ xiǎng huàn fángjiān.',
          'Tôi muốn đổi phòng.',
          '换房间 là đổi phòng (ở khách sạn). Ở ngân hàng bạn muốn đổi tiền.',
        ),
        wrong(
          'meaning',
          '我想换美元。',
          'Wǒ xiǎng huàn měiyuán.',
          'Tôi muốn đổi lấy đô la Mỹ.',
          'Câu này nói bạn muốn nhận đô la. Bạn có đô la và muốn nhận nhân dân tệ.',
        ),
      ),
      you(
        zh(
          '今天一美元换多少人民币？',
          'Jīntiān yì měiyuán huàn duōshao rénmínbì?',
          'Hôm nay một đô la đổi được bao nhiêu nhân dân tệ?',
        ),
        wrong(
          'context',
          '今天几号？',
          'Jīntiān jǐ hào?',
          'Hôm nay ngày mấy?',
          'Bạn muốn biết tỷ giá, không hỏi ngày.',
        ),
        wrong(
          'meaning',
          '今天一美元换多少美元？',
          'Jīntiān yì měiyuán huàn duōshao měiyuán?',
          'Hôm nay một đô la đổi được bao nhiêu đô la?',
          'Đô la đổi ra đô la thì không có gì để hỏi. Hãy hỏi đổi được bao nhiêu nhân dân tệ.',
        ),
        'Hỏi tỷ giá hôm nay.',
      ),
      other(
        '今天一美元换七块一。请给我您的护照。',
        'Jīntiān yì měiyuán huàn qī kuài yī. Qǐng gěi wǒ nín de hùzhào.',
        'Hôm nay một đô la đổi 7,1 tệ. Xin cho tôi hộ chiếu của anh/chị.',
      ),
      you(
        zh(
          '给您，我换三百美元。',
          'Gěi nín, wǒ huàn sānbǎi měiyuán.',
          'Gửi chị, tôi đổi ba trăm đô la.',
        ),
        wrong(
          'meaning',
          '给您，我换三百个人。',
          'Gěi nín, wǒ huàn sānbǎi ge rén.',
          'Gửi chị, tôi đổi ba trăm người.',
          'Bạn đổi tiền (đô la), không phải đổi người!',
        ),
        wrong(
          'context',
          '我没有护照，你换吧。',
          'Wǒ méiyǒu hùzhào, nǐ huàn ba.',
          'Tôi không có hộ chiếu, chị cứ đổi đi.',
          'Đổi tiền ở ngân hàng cần hộ chiếu; hãy đưa hộ chiếu và nói số tiền muốn đổi.',
        ),
      ),
      other(
        '好的。这是两千一百三十块，请您点一下。',
        'Hǎo de. Zhè shì liǎngqiān yìbǎi sānshí kuài, qǐng nín diǎn yíxià.',
        'Vâng. Đây là 2.130 tệ, xin anh/chị đếm lại.',
      ),
      you(
        zh(
          '对，两千一百三十块。谢谢！',
          'Duì, liǎngqiān yìbǎi sānshí kuài. Xièxie!',
          'Đúng, 2.130 tệ. Cảm ơn!',
        ),
        wrong(
          'meaning',
          '不对，是三百块。',
          'Bú duì, shì sānbǎi kuài.',
          'Không đúng, là ba trăm tệ.',
          'Ba trăm là số đô la bạn đưa; đổi ra được 2.130 nhân dân tệ là đúng.',
        ),
        wrong(
          'context',
          '谢谢，再给我三百。',
          'Xièxie, zài gěi wǒ sānbǎi.',
          'Cảm ơn, cho tôi thêm ba trăm.',
          'Ngân hàng đã đổi đúng số tiền; không có tiền cho thêm.',
        ),
      ),
      other('不客气。', 'Bú kèqi.', 'Không có gì.'),
    ],
    words: [
      zh('换钱', 'huàn qián', 'đổi tiền'),
      zh('美元', 'měiyuán', 'đô la Mỹ'),
      zh('人民币', 'rénmínbì', 'nhân dân tệ'),
      zh('护照', 'hùzhào', 'hộ chiếu'),
      zh('千', 'qiān', 'nghìn'),
      zh('点', 'diǎn', 'đếm (tiền)'),
      zh('慢走', 'màn zǒu', 'đi cẩn thận (lời chào)'),
    ],
  },

  'ngan-hang-buu-dien-2': {
    context: 'Bạn sẽ học một năm ở Trung Quốc và cần một thẻ ngân hàng để trả tiền và nhận tiền.',
    lines: [
      other(
        '好的，请给我您的证件。',
        'Hǎo de, qǐng gěi wǒ nín de zhèngjiàn.',
        'Vâng, xin cho tôi giấy tờ tùy thân của anh/chị.',
      ),
      you(
        zh('这是我的护照。', 'Zhè shì wǒ de hùzhào.', 'Đây là hộ chiếu của tôi.'),
        wrong(
          'meaning',
          '这是我的作业。',
          'Zhè shì wǒ de zuòyè.',
          'Đây là bài tập của tôi.',
          '证件 là giấy tờ tùy thân như hộ chiếu, không phải bài tập.',
        ),
        wrong(
          'context',
          '证件？我不知道。',
          'Zhèngjiàn? Wǒ bù zhīdào.',
          'Giấy tờ? Tôi không biết.',
          'Người nước ngoài dùng hộ chiếu làm giấy tờ; hãy đưa giấy tờ đó cho nhân viên.',
        ),
      ),
      other(
        '谢谢。您的手机号码是多少？',
        'Xièxie. Nín de shǒujī hàomǎ shì duōshao?',
        'Cảm ơn. Số điện thoại di động của anh/chị là bao nhiêu?',
      ),
      you(
        zh(
          '我的手机号码是一三八一二三四五六七八。',
          'Wǒ de shǒujī hàomǎ shì yāo sān bā yāo èr sān sì wǔ liù qī bā.',
          'Số điện thoại của tôi là 138 1234 5678.',
        ),
        wrong(
          'meaning',
          '我的手机是苹果的。',
          'Wǒ de shǒujī shì Píngguǒ de.',
          'Điện thoại của tôi là của Apple.',
          'Nhân viên hỏi số điện thoại (号码), không hỏi hãng điện thoại.',
        ),
        wrong(
          'context',
          '我的手机号码是八八八。',
          'Wǒ de shǒujī hàomǎ shì bā bā bā.',
          'Số điện thoại của tôi là 888.',
          'Số điện thoại di động ở Trung Quốc có 11 chữ số; hãy đọc đủ số.',
        ),
      ),
      other(
        '好的。请在这里输入密码，输两次。',
        'Hǎo de. Qǐng zài zhèlǐ shūrù mìmǎ, shū liǎng cì.',
        'Vâng. Xin nhập mật khẩu ở đây, nhập hai lần.',
      ),
      you(
        zh('好了，输完了。', 'Hǎo le, shū wán le.', 'Xong rồi, tôi nhập xong rồi.'),
        wrong(
          'context',
          '我的密码是一二三四五六。',
          'Wǒ de mìmǎ shì yī èr sān sì wǔ liù.',
          'Mật khẩu của tôi là 123456.',
          'Mật khẩu phải giữ bí mật, đừng đọc to cho người khác nghe. Chỉ cần báo đã nhập xong.',
        ),
        wrong(
          'meaning',
          '好了，吃完了。',
          'Hǎo le, chī wán le.',
          'Xong rồi, ăn xong rồi.',
          '完 đứng sau động từ để nói đã làm xong việc đó; ở đây bạn nhập (输) mật khẩu, không phải ăn.',
        ),
      ),
      you(
        zh(
          '这张卡什么时候可以用？',
          'Zhè zhāng kǎ shénme shíhou kěyǐ yòng?',
          'Thẻ này khi nào dùng được?',
        ),
        wrong(
          'context',
          '这张卡多少钱？',
          'Zhè zhāng kǎ duōshao qián?',
          'Thẻ này bao nhiêu tiền?',
          'Bạn muốn biết khi nào bắt đầu dùng được thẻ, không hỏi giá.',
        ),
        wrong(
          'meaning',
          '这张卡什么时候可以吃？',
          'Zhè zhāng kǎ shénme shíhou kěyǐ chī?',
          'Thẻ này khi nào ăn được?',
          'Thẻ ngân hàng thì dùng (用), không ăn được!',
        ),
        'Hỏi khi nào dùng được thẻ.',
      ),
      other(
        '现在就可以用了。这是您的卡。',
        'Xiànzài jiù kěyǐ yòng le. Zhè shì nín de kǎ.',
        'Dùng được ngay bây giờ. Đây là thẻ của anh/chị.',
      ),
      you(
        zh('太好了，谢谢您！', 'Tài hǎo le, xièxie nín!', 'Tốt quá, cảm ơn chị!'),
        wrong(
          'context',
          '不用谢！',
          'Bú yòng xiè!',
          'Không cần cảm ơn!',
          '不用谢 dùng để đáp lời cảm ơn; nhân viên vừa làm thẻ cho bạn, hãy cảm ơn.',
        ),
        wrong(
          'context',
          '太好了，再办十张。',
          'Tài hǎo le, zài bàn shí zhāng.',
          'Tốt quá, làm thêm mười thẻ.',
          'Bạn chỉ cần một thẻ; hãy cảm ơn nhân viên.',
        ),
      ),
    ],
    words: [
      zh('办', 'bàn', 'làm (thủ tục)'),
      zh('张', 'zhāng', 'lượng từ (thẻ, giấy)'),
      zh('银行卡', 'yínhángkǎ', 'thẻ ngân hàng'),
      zh('证件', 'zhèngjiàn', 'giấy tờ tùy thân'),
      zh('号码', 'hàomǎ', 'số (điện thoại)'),
      zh('输入', 'shūrù', 'nhập (vào)'),
      zh('密码', 'mìmǎ', 'mật khẩu'),
      zh('完', 'wán', 'xong'),
    ],
  },

  'ngan-hang-buu-dien-3': {
    context: 'Bạn muốn gửi một hộp quà về cho gia đình ở Việt Nam.',
    lines: [
      other('你好，要寄什么？', 'Nǐ hǎo, yào jì shénme?', 'Chào bạn, bạn muốn gửi gì?'),
      you(
        zh(
          '我要寄这个盒子，寄到越南。',
          'Wǒ yào jì zhège hézi, jì dào Yuènán.',
          'Tôi muốn gửi hộp này, gửi về Việt Nam.',
        ),
        wrong(
          'meaning',
          '我要寄这个盒子，寄到医院。',
          'Wǒ yào jì zhège hézi, jì dào yīyuàn.',
          'Tôi muốn gửi hộp này, gửi tới bệnh viện.',
          'Bạn muốn gửi về Việt Nam cho gia đình, không phải tới bệnh viện.',
        ),
        wrong(
          'meaning',
          '我要买这个盒子。',
          'Wǒ yào mǎi zhège hézi.',
          'Tôi muốn mua cái hộp này.',
          'Ở bưu điện bạn muốn gửi (寄) hộp đi, không phải mua hộp.',
        ),
      ),
      other('盒子里是什么东西？', 'Hézi lǐ shì shénme dōngxi?', 'Trong hộp là đồ gì?'),
      you(
        zh('是衣服和书。', 'Shì yīfu hé shū.', 'Là quần áo và sách.'),
        wrong(
          'meaning',
          '是我的妈妈。',
          'Shì wǒ de māma.',
          'Là mẹ tôi.',
          'Nhân viên hỏi đồ trong hộp, không hỏi gửi cho ai.',
        ),
        wrong(
          'polite',
          '你看吧，我不说。',
          'Nǐ kàn ba, wǒ bù shuō.',
          'Chị tự xem đi, tôi không nói.',
          'Bưu điện cần biết đồ gửi đi để kiểm tra; trả lời như vậy là thiếu lịch sự.',
        ),
      ),
      other(
        '好的，三公斤。快递一百二十块，普通的六十块。',
        'Hǎo de, sān gōngjīn. Kuàidì yìbǎi èrshí kuài, pǔtōng de liùshí kuài.',
        'Vâng, ba ký. Gửi nhanh 120 tệ, gửi thường 60 tệ.',
      ),
      you(
        zh('我要快递。', 'Wǒ yào kuàidì.', 'Tôi gửi nhanh.'),
        wrong(
          'meaning',
          '我要一百二十个。',
          'Wǒ yào yìbǎi èrshí ge.',
          'Tôi muốn 120 cái.',
          '120 là giá tiền gửi nhanh; hãy chọn cách gửi.',
        ),
        wrong(
          'context',
          '都太贵了，我不寄了。',
          'Dōu tài guì le, wǒ bú jì le.',
          'Đắt quá cả, tôi không gửi nữa.',
          'Bạn muốn gửi quà về cho gia đình; hãy chọn một cách gửi.',
        ),
      ),
      you(
        zh('几天能到？', 'Jǐ tiān néng dào?', 'Mấy ngày thì tới?'),
        wrong(
          'meaning',
          '几点能到？',
          'Jǐ diǎn néng dào?',
          'Mấy giờ thì tới?',
          'Gửi về Việt Nam mất vài ngày; hãy hỏi số ngày (天), không phải giờ.',
        ),
        wrong(
          'grammar',
          '能到几天？',
          'Néng dào jǐ tiān?',
          'Tới được mấy ngày?',
          'Muốn hỏi bao lâu thì tới, đặt "mấy ngày" trước động từ.',
        ),
        'Hỏi mấy ngày thì tới.',
      ),
      other(
        '五天左右。请在这儿写一下地址。',
        'Wǔ tiān zuǒyòu. Qǐng zài zhèr xiě yíxià dìzhǐ.',
        'Khoảng năm ngày. Xin viết địa chỉ ở đây.',
      ),
      you(
        zh(
          '好的，写好了。给你钱。',
          'Hǎo de, xiě hǎo le. Gěi nǐ qián.',
          'Vâng, viết xong rồi. Gửi chị tiền.',
        ),
        wrong(
          'context',
          '我不会写字。',
          'Wǒ bú huì xiě zì.',
          'Tôi không biết viết chữ.',
          'Bạn cần viết địa chỉ người nhận để bưu kiện tới nơi; hãy viết rồi trả tiền.',
        ),
        wrong(
          'meaning',
          '好的，写好了。你给我钱。',
          'Hǎo de, xiě hǎo le. Nǐ gěi wǒ qián.',
          'Vâng, viết xong rồi. Chị đưa tiền cho tôi.',
          'Bạn là người gửi nên bạn trả tiền, không phải nhận tiền.',
        ),
      ),
      other(
        '好的，这是您的单子，谢谢！',
        'Hǎo de, zhè shì nín de dānzi, xièxie!',
        'Vâng, đây là biên nhận của anh/chị, cảm ơn!',
      ),
    ],
    words: [
      zh('寄', 'jì', 'gửi (thư, đồ)'),
      zh('盒子', 'hézi', 'cái hộp'),
      zh('越南', 'Yuènán', 'Việt Nam'),
      zh('公斤', 'gōngjīn', 'ki-lô-gam'),
      zh('快递', 'kuàidì', 'chuyển phát nhanh'),
      zh('普通', 'pǔtōng', 'thường, bình thường'),
      zh('左右', 'zuǒyòu', 'khoảng'),
      zh('地址', 'dìzhǐ', 'địa chỉ'),
      zh('单子', 'dānzi', 'biên nhận, phiếu'),
    ],
  },
};

/** V26-58: the conversation of the topic (§7 "Mở đầu cuộc hội thoại"); branch k = situation ngan-hang-buu-dien-k. */
export const BANK_POST_VISIT: ConvVisit = {
  opener: convRole('Nhân viên ngân hàng', '工作人员', 'gōngzuò rényuán'),
  you: 'Khách hàng',
  context: 'Bạn lấy số thứ tự rồi tới quầy giao dịch của ngân hàng; quầy bưu điện ở ngay bên cạnh.',
  opening: [
    zh(
      '您好，请问您要办什么业务？',
      'Nín hǎo, qǐngwèn nín yào bàn shénme yèwù?',
      'Xin chào, xin hỏi anh/chị cần làm giao dịch gì ạ?',
    ),
  ],
  branches: [
    {
      choice: zh('我想换钱。', 'Wǒ xiǎng huàn qián.', 'Tôi muốn đổi tiền.'),
      again: zh('我还想换钱。', 'Wǒ hái xiǎng huàn qián.', 'Tôi còn muốn đổi tiền.'),
      transition: [
        zh(
          '换钱请去旁边的银行。',
          'Huàn qián qǐng qù pángbiān de yínháng.',
          'Đổi tiền xin mời sang ngân hàng bên cạnh.',
        ),
      ],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh(
        '我想办一张银行卡。',
        'Wǒ xiǎng bàn yì zhāng yínhángkǎ.',
        'Tôi muốn làm một thẻ ngân hàng.',
      ),
      again: zh(
        '我还想办一张银行卡。',
        'Wǒ hái xiǎng bàn yì zhāng yínhángkǎ.',
        'Tôi còn muốn làm một thẻ ngân hàng.',
      ),
      transition: [
        zh(
          '办银行卡请去旁边的银行。',
          'Bàn yínhángkǎ qǐng qù pángbiān de yínháng.',
          'Làm thẻ ngân hàng xin mời sang ngân hàng bên cạnh.',
        ),
      ],
      more: zh('还有别的事吗？', 'Hái yǒu biéde shì ma?', 'Anh/chị còn việc gì nữa không ạ?'),
      closing: [zh('不客气，再见！', 'Bú kèqi, zàijiàn!', 'Không có gì, tạm biệt!')],
    },
    {
      choice: zh('我想寄一个包裹。', 'Wǒ xiǎng jì yí ge bāoguǒ.', 'Tôi muốn gửi một bưu kiện.'),
      again: zh(
        '我还想寄一个包裹。',
        'Wǒ hái xiǎng jì yí ge bāoguǒ.',
        'Tôi còn muốn gửi một bưu kiện.',
      ),
      transition: [
        zh(
          '寄包裹请去旁边的邮局。',
          'Jì bāoguǒ qǐng qù pángbiān de yóujú.',
          'Gửi bưu kiện xin mời sang bưu điện bên cạnh.',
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
  words: [zh('业务', 'yèwù', 'giao dịch, nghiệp vụ'), zh('别的', 'biéde', 'khác, cái khác')],
};
