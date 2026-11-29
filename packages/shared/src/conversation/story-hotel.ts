/**
 * 022 topic 2 "Khách sạn" as a 3D story — V26-61, extended to 5 stages by the owner on 2026-11-29 (V26-62, decisions.md;
 * spec not updated on the owner's instruction):
 *  1. Nhận phòng (situation 2.1, word for word) at the lobby desk → the HV rides the lift up to room 816;
 *  2. NEW Gặp nhân viên buồng phòng — the housekeeper at the room door brings water, asks when to clean, a pillow;
 *  3. Báo phòng có vấn đề (situation 2.2, word for word — it is a phone call to the desk) from the bedside phone;
 *  4. NEW Gọi đồ ăn lên phòng — a phone call to room service, the tray arrives;
 *  5. Trả phòng (situation 2.3, word for word) at the lobby desk after the lift ride down.
 * The two new stages need the Chinese teacher's review like every new line (AC-11.12, NFR-4) before release.
 */
import { other, wrong, you, zh } from './script-kit.js';
import type { StoryScript, StoryStageScript } from './story.js';
import { HOTEL } from './topic-2-hotel.js';

const situation = (id: string, context: string): StoryStageScript => {
  const s = HOTEL[id];
  if (!s) throw new Error(`missing ${id}`);
  return { ...s, context, moves: [] };
};

/** Stage 2 (new): the housekeeper at the door of room 816. */
const HOUSEKEEPING: StoryStageScript = {
  context: 'Bạn vừa vào phòng 816 thì có tiếng gõ cửa. Nhân viên buồng phòng đến chào bạn.',
  lines: [
    other(
      '您好！我是客房服务员。这是您的两瓶水。',
      'Nín hǎo! Wǒ shì kèfáng fúwùyuán. Zhè shì nín de liǎng píng shuǐ.',
      'Xin chào! Tôi là nhân viên buồng phòng. Đây là hai chai nước của anh/chị.',
    ),
    you(
      zh('谢谢你！', 'Xièxie nǐ!', 'Cảm ơn chị!'),
      wrong(
        'polite',
        '我不要水，你走吧。',
        'Wǒ bú yào shuǐ, nǐ zǒu ba.',
        'Tôi không cần nước, chị đi đi.',
        'Nhân viên mang nước tới tặng bạn. Đuổi đi như vậy là thiếu lịch sự — hãy cảm ơn.',
      ),
      wrong(
        'context',
        '我不是服务员。',
        'Wǒ bú shì fúwùyuán.',
        'Tôi không phải nhân viên phục vụ.',
        'Nhân viên đang giới thiệu chính mình, không hỏi bạn có phải nhân viên không. Hãy cảm ơn vì chai nước.',
      ),
    ),
    other(
      '不客气。请问您明天几点需要打扫房间？',
      'Bú kèqi. Qǐngwèn nín míngtiān jǐ diǎn xūyào dǎsǎo fángjiān?',
      'Không có gì. Xin hỏi ngày mai mấy giờ anh/chị cần dọn phòng?',
    ),
    you(
      zh('上午十点以后吧。', 'Shàngwǔ shí diǎn yǐhòu ba.', 'Sau 10 giờ sáng nhé.'),
      wrong(
        'meaning',
        '昨天上午十点。',
        'Zuótiān shàngwǔ shí diǎn.',
        '10 giờ sáng hôm qua.',
        'Nhân viên hỏi về ngày mai, không phải hôm qua. Hãy nói giờ dọn phòng ngày mai.',
      ),
      wrong(
        'context',
        '我不知道房间在哪儿。',
        'Wǒ bù zhīdào fángjiān zài nǎr.',
        'Tôi không biết phòng ở đâu.',
        'Bạn đang ở trong phòng rồi. Nhân viên hỏi mấy giờ dọn phòng — hãy nói một giờ.',
      ),
    ),
    other(
      '好的。您还需要别的吗？',
      'Hǎo de. Nín hái xūyào bié de ma?',
      'Vâng. Anh/chị còn cần gì khác không?',
    ),
    you(
      zh(
        '能再给我一个枕头吗？',
        'Néng zài gěi wǒ yí ge zhěntou ma?',
        'Cho tôi thêm một cái gối được không?',
      ),
      wrong(
        'polite',
        '给我枕头！',
        'Gěi wǒ zhěntou!',
        'Đưa gối cho tôi!',
        'Ra lệnh cộc lốc như vậy là thiếu lịch sự. Hãy hỏi nhẹ nhàng: 能……吗？',
      ),
      wrong(
        'meaning',
        '我想买一个枕头。',
        'Wǒ xiǎng mǎi yí ge zhěntou.',
        'Tôi muốn mua một cái gối.',
        'Gối trong khách sạn không phải để mua. Hãy xin thêm một cái gối.',
      ),
    ),
    other(
      '没问题，我马上拿来。',
      'Méi wèntí, wǒ mǎshàng ná lái.',
      'Không vấn đề gì, tôi mang tới ngay.',
    ),
    you(
      zh('太好了，谢谢！', 'Tài hǎo le, xièxie!', 'Tuyệt quá, cảm ơn chị!'),
      wrong(
        'context',
        '没问题。',
        'Méi wèntí.',
        'Không vấn đề gì.',
        'Câu này là lời của nhân viên. Nhân viên sẽ mang gối tới — hãy cảm ơn.',
      ),
      wrong(
        'context',
        '不用了，再见！',
        'Bú yòng le, zàijiàn!',
        'Thôi khỏi, tạm biệt!',
        'Bạn vừa xin thêm gối. Nói "không cần" lúc này là trái ý mình — hãy cảm ơn.',
      ),
    ),
    other(
      '不客气，祝您住得愉快！',
      'Bú kèqi, zhù nín zhù de yúkuài!',
      'Không có gì, chúc anh/chị ở vui vẻ!',
    ),
  ],
  words: [
    zh('客房服务员', 'kèfáng fúwùyuán', 'nhân viên buồng phòng'),
    zh('瓶', 'píng', 'chai, bình'),
    zh('需要', 'xūyào', 'cần'),
    zh('打扫', 'dǎsǎo', 'dọn dẹp'),
    zh('枕头', 'zhěntou', 'cái gối'),
    zh('马上', 'mǎshàng', 'ngay lập tức'),
    zh('愉快', 'yúkuài', 'vui vẻ'),
  ],
  moves: [],
};

/** Stage 4 (new): a phone call to room service. */
const ROOM_SERVICE: StoryStageScript = {
  context:
    'Điều hòa đã được sửa xong. Bạn thấy đói, nên gọi điện cho bộ phận phục vụ phòng để đặt đồ ăn.',
  lines: [
    other(
      '您好，客房送餐服务。请问您要点什么？',
      'Nín hǎo, kèfáng sòngcān fúwù. Qǐngwèn nín yào diǎn shénme?',
      'Xin chào, bộ phận mang đồ ăn lên phòng đây ạ. Anh/chị muốn gọi món gì?',
    ),
    you(
      zh(
        '我要一碗牛肉面和一杯茶。',
        'Wǒ yào yì wǎn niúròumiàn hé yì bēi chá.',
        'Tôi muốn một bát mì bò và một cốc trà.',
      ),
      wrong(
        'context',
        '我要一个房间。',
        'Wǒ yào yí ge fángjiān.',
        'Tôi muốn một phòng.',
        'Bạn đã có phòng rồi. Bộ phận này hỏi bạn muốn ăn uống gì — hãy gọi món.',
      ),
      wrong(
        'context',
        '我不饿。',
        'Wǒ bú è.',
        'Tôi không đói.',
        'Bạn gọi điện vì đang đói. Hãy nói món bạn muốn ăn.',
      ),
    ),
    other(
      '好的。请问您的房间号是多少？',
      'Hǎo de. Qǐngwèn nín de fángjiānhào shì duōshao?',
      'Vâng. Xin hỏi số phòng của anh/chị là bao nhiêu?',
    ),
    you(
      zh('八一六。', 'Bā yāo liù.', 'Phòng 816.'),
      wrong(
        'meaning',
        '我叫李明。',
        'Wǒ jiào Lǐ Míng.',
        'Tôi tên là Lý Minh.',
        'Nhân viên hỏi số phòng, không hỏi tên. Hãy nói số phòng của bạn.',
      ),
      wrong(
        'meaning',
        '十六块。',
        'Shíliù kuài.',
        'Mười sáu đồng.',
        'Đây là giá tiền, không phải số phòng. Phòng của bạn là 816.',
      ),
    ),
    other(
      '一共五十八块，记在房费里，可以吗？',
      'Yígòng wǔshíbā kuài, jì zài fángfèi lǐ, kěyǐ ma?',
      'Tổng cộng 58 đồng, ghi vào tiền phòng, được không ạ?',
    ),
    you(
      zh(
        '可以。多长时间能送到？',
        'Kěyǐ. Duō cháng shíjiān néng sòngdào?',
        'Được. Bao lâu thì mang tới?',
      ),
      wrong(
        'polite',
        '太贵了，我不给钱！',
        'Tài guì le, wǒ bù gěi qián!',
        'Đắt quá, tôi không trả tiền!',
        'Từ chối trả tiền như vậy là thiếu lịch sự. Hãy đồng ý và hỏi bao lâu thì mang tới.',
      ),
      wrong(
        'context',
        '可以，我现在去餐厅。',
        'Kěyǐ, wǒ xiànzài qù cāntīng.',
        'Được, bây giờ tôi đi nhà hàng.',
        'Bạn gọi đồ ăn để mang lên phòng, không cần tự đi nhà hàng. Hãy hỏi bao lâu thì mang tới.',
      ),
    ),
    other('大概二十分钟。', 'Dàgài èrshí fēnzhōng.', 'Khoảng hai mươi phút.'),
    you(
      zh('好的，谢谢！', 'Hǎo de, xièxie!', 'Vâng, cảm ơn!'),
      wrong(
        'meaning',
        '二十个人。',
        'Èrshí ge rén.',
        'Hai mươi người.',
        'Nhân viên nói thời gian (二十分钟), không nói số người. Hãy cảm ơn.',
      ),
      wrong(
        'context',
        '不要了，再见！',
        'Bú yào le, zàijiàn!',
        'Không cần nữa, tạm biệt!',
        'Bạn vừa gọi món xong. Hủy ngay lúc này là trái ý mình — hãy cảm ơn.',
      ),
    ),
    other('不客气，请稍等。', 'Bú kèqi, qǐng shāo děng.', 'Không có gì, xin chờ một chút.'),
  ],
  words: [
    zh('送餐', 'sòngcān', 'mang đồ ăn tới'),
    zh('服务', 'fúwù', 'phục vụ, dịch vụ'),
    zh('碗', 'wǎn', 'bát'),
    zh('房间号', 'fángjiānhào', 'số phòng'),
    zh('记', 'jì', 'ghi'),
    zh('房费', 'fángfèi', 'tiền phòng'),
    zh('大概', 'dàgài', 'khoảng'),
    zh('稍等', 'shāo děng', 'chờ một chút'),
  ],
  moves: [],
};

export const HOTEL_STORY_SCRIPT: StoryScript = {
  stages: [
    situation(
      'khach-san-1',
      'Bạn vừa tới một khách sạn ở Bắc Kinh vào buổi chiều và kéo vali vào sảnh. Bạn đã đặt phòng trên mạng với tên Lý Minh.',
    ),
    HOUSEKEEPING,
    situation(
      'khach-san-2',
      'Buổi tối trong phòng khách sạn rất nóng. Bạn gọi điện xuống quầy lễ tân.',
    ),
    ROOM_SERVICE,
    situation(
      'khach-san-3',
      'Hai ngày sau, bạn kéo vali xuống sảnh để trả phòng. Chuyến bay của bạn lúc 6 giờ tối.',
    ),
  ],
  interludes: [
    { after: 1, steps: [{ move: 'toLift' }, { move: 'liftUp' }] },
    { after: 2, steps: [{ move: 'eveningFalls' }] },
    { after: 3, steps: [{ move: 'hangUp' }] },
    {
      after: 4,
      steps: [
        { move: 'trayArrives' },
        { move: 'nightPasses' },
        { move: 'toRoomDoor' },
        { move: 'liftDown' },
      ],
    },
  ],
};
