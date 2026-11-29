/**
 * 022 V26-61 — the lines of the 3D stories of topics 3 – 8 (spec §7 "Câu chuyện của chủ đề 2 – 8"): each stage is its
 * situation word for word, with the stage context rewritten for the place and the time of the story and only the minimal
 * edits of §7 "Chỉnh sửa khi nối tình huống" (4 · stage 3: 五分糖; 6 · stage 3: a headache and a slight fever — plus, found
 * while chaining, the pharmacist's 治咳嗽的 → 治感冒的). Interludes are scripted moves without lines. Every rewritten
 * context and edited line is reviewed by the Chinese teacher before release (AC-11.12, NFR-4).
 */
import type { ConvLine, ConvScript, Zh } from './rules.js';
import { other, wrong, you, zh } from './script-kit.js';
import type { StoryScript, StoryStageScript } from './story.js';
import { DRINKS as DRINKS_SCRIPTS } from './topic-4-drinks.js';
import { MARKET as MARKET_SCRIPTS } from './topic-3-market.js';
import { TRAVEL as TRAVEL_SCRIPTS } from './topic-5-travel.js';
import { CLINIC as CLINIC_SCRIPTS } from './topic-6-clinic.js';
import { BANK_POST } from './topic-7-bank-post.js';
import { STATION as STATION_SCRIPTS } from './topic-8-station.js';

/** A minimal chaining edit: the line (right reply, wrong option or the other role's line) whose Hanzi is `hanzi`. */
interface Edit {
  hanzi: string;
  to: Zh;
}

const swap = <T extends Zh>(z: T, edits: readonly Edit[]): T => {
  const e = edits.find((x) => x.hanzi === z.hanzi);
  return e ? { ...z, ...e.to } : z;
};

function stage(
  scripts: Readonly<Record<string, ConvScript>>,
  id: string,
  context: string,
  edits: readonly Edit[] = [],
): StoryStageScript {
  const s = scripts[id];
  if (!s) throw new Error(`missing ${id}`);
  const lines = s.lines.map((l): ConvLine => {
    if (l.speaker !== 'you') return swap(l, edits);
    const [w1, w2] = l.wrong;
    return { ...swap(l, edits), wrong: [swap(w1, edits), swap(w2, edits)] };
  });
  return { ...s, context, lines, moves: [] };
}

const steps = (...moves: string[]) => moves.map((move) => ({ move }));

/** §7 "Chỉnh sửa khi nối tình huống", topic 4 · stage 3: the HV ordered 五分糖 in stage 1. */
const SUGAR: readonly Edit[] = [
  {
    hanzi: '我点的是少糖，可是这杯太甜了。',
    to: {
      hanzi: '我点的是五分糖，可是这杯太甜了。',
      pinyin: 'Wǒ diǎn de shì wǔ fēn táng, kěshì zhè bēi tài tián le.',
      meaning: 'Tôi gọi 50% đường, nhưng cốc này ngọt quá.',
    },
  },
  {
    hanzi: '我点的是少糖，所以这杯太甜了。',
    to: {
      hanzi: '我点的是五分糖，所以这杯太甜了。',
      pinyin: 'Wǒ diǎn de shì wǔ fēn táng, suǒyǐ zhè bēi tài tián le.',
      meaning: 'Tôi gọi 50% đường, vì vậy cốc này ngọt quá.',
    },
  },
  {
    hanzi: '我点的是少糖，这杯不太甜。',
    to: {
      hanzi: '我点的是五分糖，这杯不太甜。',
      pinyin: 'Wǒ diǎn de shì wǔ fēn táng, zhè bēi bú tài tián.',
      meaning: 'Tôi gọi 50% đường, cốc này không ngọt lắm.',
    },
  },
  {
    hanzi: '您的奶茶，少糖。真不好意思！',
    to: {
      hanzi: '您的奶茶，五分糖。真不好意思！',
      pinyin: 'Nín de nǎichá, wǔ fēn táng. Zhēn bù hǎoyìsi!',
      meaning: 'Trà sữa 50% đường của anh/chị đây. Thật ngại quá!',
    },
  },
];

/** Topic 6 · stage 3: the doctor of stage 2 found a cold with a headache and a slight fever. */
const SYMPTOMS: readonly Edit[] = [
  {
    hanzi: '我感冒了，有点儿咳嗽。',
    to: {
      hanzi: '我感冒了，有点儿头疼。',
      pinyin: 'Wǒ gǎnmào le, yǒudiǎnr tóuténg.',
      meaning: 'Tôi bị cảm, hơi đau đầu.',
    },
  },
  {
    hanzi: '不发烧。',
    to: { hanzi: '有点儿发烧。', pinyin: 'Yǒudiǎnr fāshāo.', meaning: 'Hơi sốt.' },
  },
  {
    hanzi: '这个药不错，治咳嗽的。',
    to: {
      hanzi: '这个药不错，治感冒的。',
      pinyin: 'Zhège yào búcuò, zhì gǎnmào de.',
      meaning: 'Thuốc này tốt, trị cảm.',
    },
  },
];

export const MARKET_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      MARKET_SCRIPTS,
      'sieu-thi-cho-1',
      'Bạn xách giỏ vào siêu thị gần nhà để mua sữa và hoa quả.',
    ),
    stage(
      MARKET_SCRIPTS,
      'sieu-thi-cho-2',
      'Táo ở sạp hoa quả cạnh siêu thị trông rất tươi. Bạn ghé hỏi giá.',
    ),
    stage(MARKET_SCRIPTS, 'sieu-thi-cho-3', 'Bạn đã mua đủ đồ. Hãy ra quầy thu ngân để trả tiền.'),
  ],
  interludes: [
    { after: 1, steps: steps('toFridge', 'takeMilk', 'toMarket') },
    { after: 2, steps: steps('getApples', 'toCashier') },
  ],
};

export const DRINKS_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      DRINKS_SCRIPTS,
      'tra-sua-ca-phe-1',
      'Trời nóng, bạn ghé quán trà sữa trên đường đi học về.',
    ),
    stage(DRINKS_SCRIPTS, 'tra-sua-ca-phe-2', 'Bạn của bạn nhắn nhờ mua thêm một cốc cà phê.'),
    stage(
      DRINKS_SCRIPTS,
      'tra-sua-ca-phe-3',
      'Bạn uống thử trà sữa — ngọt quá, dù bạn đã gọi 50% đường. Bạn mang cốc tới quầy nhận đồ.',
      SUGAR,
    ),
  ],
  interludes: [
    { after: 1, steps: steps('brewTea', 'takeTea', 'teaToTable', 'staffToOrder') },
    { after: 2, steps: steps('coffeeToTable', 'sitDown', 'staffToPickup') },
  ],
};

export const TRAVEL_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(TRAVEL_SCRIPTS, 'di-lai-1', 'Bạn đang đứng ở một ngã tư lạ và muốn đi tàu điện ngầm.'),
    stage(
      TRAVEL_SCRIPTS,
      'di-lai-2',
      'Ga còn khá xa và trời sắp mưa. Bạn quyết định đi taxi tới Đại học Bắc Kinh.',
    ),
    stage(
      TRAVEL_SCRIPTS,
      'di-lai-3',
      'Hôm sau, bạn muốn tự đi tàu điện ngầm tới vườn bách thú. Bạn hỏi nhân viên ga ở lối xuống.',
    ),
  ],
  interludes: [
    { after: 1, steps: steps('passerbyLeaves', 'toTaxi') },
    { after: 2, steps: steps('rideToMetro') },
  ],
};

export const CLINIC_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      CLINIC_SCRIPTS,
      'benh-vien-1',
      'Bạn bị đau họng hai ngày nay và tới quầy đăng ký của bệnh viện để đặt lịch khám.',
    ),
    stage(
      CLINIC_SCRIPTS,
      'benh-vien-2',
      'Đến giờ hẹn, bác sĩ mời bạn vào phòng khám. Hôm nay bạn còn bị sốt và đau đầu.',
    ),
    stage(
      CLINIC_SCRIPTS,
      'benh-vien-3',
      'Bác sĩ dặn bạn uống thuốc. Bạn tới quầy thuốc ngay trong sảnh bệnh viện để mua.',
      SYMPTOMS,
    ),
  ],
  interludes: [
    { after: 1, steps: steps('toBench', 'sitBench', 'clinicLight') },
    { after: 2, steps: steps('leaveClinic') },
  ],
};

export const BANK_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      BANK_POST,
      'ngan-hang-buu-dien-1',
      'Bạn mới tới Trung Quốc và vào ngân hàng để đổi tiền.',
    ),
    stage(
      BANK_POST,
      'ngan-hang-buu-dien-2',
      'Bạn sẽ học một năm ở Trung Quốc nên muốn làm thêm một thẻ ngân hàng để tiện trả và nhận tiền.',
    ),
    stage(
      BANK_POST,
      'ngan-hang-buu-dien-3',
      'Bạn mang hộp quà sang quầy bưu điện bên cạnh để gửi về cho gia đình ở Việt Nam.',
    ),
  ],
  interludes: [
    { after: 1, steps: steps('toTicket', 'takeTicket', 'waitChairs', 'sitChairs') },
    { after: 2, steps: steps('carryGift') },
  ],
};

/** V26-64 — Ga tàu stage 3 (new): the conductor at the door of the train checks the ticket and shows the seat. */
const BOARDING: StoryStageScript = {
  context: 'Một tiếng sau, tàu đi Thượng Hải đã vào ga. Nhân viên tàu đứng ở cửa toa kiểm tra vé.',
  lines: [
    other('您好，请出示车票。', 'Nín hǎo, qǐng chūshì chēpiào.', 'Xin chào, xin cho xem vé tàu.'),
    you(
      zh('好的，这是我的车票。', 'Hǎo de, zhè shì wǒ de chēpiào.', 'Vâng, đây là vé tàu của tôi.'),
      wrong(
        'meaning',
        '我没有钱。',
        'Wǒ méiyǒu qián.',
        'Tôi không có tiền.',
        'Nhân viên hỏi vé tàu, không hỏi tiền. Hãy đưa vé.',
      ),
      wrong(
        'polite',
        '我不给你看。',
        'Wǒ bù gěi nǐ kàn.',
        'Tôi không cho anh xem.',
        'Lên tàu phải đưa vé cho nhân viên kiểm tra; từ chối như vậy là thiếu lịch sự.',
      ),
    ),
    other(
      '您是五号车厢，十二号座位。',
      "Nín shì wǔ hào chēxiāng, shí'èr hào zuòwèi.",
      'Anh/chị ở toa số 5, ghế số 12.',
    ),
    you(
      zh('请问五号车厢在哪儿？', 'Qǐngwèn wǔ hào chēxiāng zài nǎr?', 'Xin hỏi toa số 5 ở đâu?'),
      wrong(
        'context',
        '我想坐飞机。',
        'Wǒ xiǎng zuò fēijī.',
        'Tôi muốn đi máy bay.',
        'Bạn đang lên tàu hỏa. Hãy hỏi toa số 5 ở đâu.',
      ),
      wrong(
        'meaning',
        '十二号是几点？',
        "Shí'èr hào shì jǐ diǎn?",
        'Số 12 là mấy giờ?',
        '十二号 ở đây là số ghế, không phải giờ. Hãy hỏi toa của bạn ở đâu.',
      ),
    ),
    other(
      '往前走，第二个门就是。',
      'Wǎng qián zǒu, dì-èr ge mén jiù shì.',
      'Đi thẳng lên, cửa thứ hai là đến.',
    ),
    you(
      zh(
        '好的。我的箱子放在哪儿？',
        'Hǎo de. Wǒ de xiāngzi fàng zài nǎr?',
        'Vâng. Vali của tôi để ở đâu?',
      ),
      wrong(
        'meaning',
        '第二个人是谁？',
        'Dì-èr ge rén shì shéi?',
        'Người thứ hai là ai?',
        'Nhân viên nói cửa thứ hai, không nói người. Hãy hỏi chỗ để vali.',
      ),
      wrong(
        'context',
        '我不走。',
        'Wǒ bù zǒu.',
        'Tôi không đi.',
        'Bạn sắp lên tàu đi Thượng Hải. Hãy hỏi chỗ để vali.',
      ),
    ),
    other('可以放在座位上面。', 'Kěyǐ fàng zài zuòwèi shàngmiàn.', 'Có thể để ở phía trên ghế.'),
    you(
      zh('谢谢您！', 'Xièxie nín!', 'Cảm ơn anh!'),
      wrong(
        'context',
        '不客气。',
        'Bú kèqi.',
        'Không có gì.',
        'Câu này dùng để đáp lời cảm ơn. Nhân viên vừa giúp bạn — hãy cảm ơn.',
      ),
      wrong(
        'meaning',
        '我放在你上面。',
        'Wǒ fàng zài nǐ shàngmiàn.',
        'Tôi để ở trên anh.',
        'Vali để phía trên ghế, không phải trên người nhân viên. Hãy cảm ơn.',
      ),
    ),
    other(
      '不客气，祝您旅途愉快！',
      'Bú kèqi, zhù nín lǚtú yúkuài!',
      'Không có gì, chúc anh/chị có chuyến đi vui vẻ!',
    ),
  ],
  words: [
    zh('出示', 'chūshì', 'xuất trình'),
    zh('车票', 'chēpiào', 'vé tàu xe'),
    zh('车厢', 'chēxiāng', 'toa tàu'),
    zh('座位', 'zuòwèi', 'chỗ ngồi'),
    zh('箱子', 'xiāngzi', 'vali, hòm'),
    zh('放', 'fàng', 'để, đặt'),
    zh('旅途', 'lǚtú', 'chuyến đi'),
    zh('愉快', 'yúkuài', 'vui vẻ'),
  ],
  moves: [],
};

/** V26-64 — Sân bay stage 2 (new): changing the yuan left over at the exchange counter. */
const EXCHANGE: StoryStageScript = {
  context:
    'Làm thủ tục xong, bạn còn một ít nhân dân tệ. Bạn tới quầy đổi tiền trong sảnh để đổi lại.',
  lines: [
    other(
      '您好，您要换什么钱？',
      'Nín hǎo, nín yào huàn shénme qián?',
      'Xin chào, anh/chị muốn đổi tiền gì?',
    ),
    you(
      zh(
        '我想把人民币换成越南盾。',
        'Wǒ xiǎng bǎ rénmínbì huàn chéng Yuènán dùn.',
        'Tôi muốn đổi nhân dân tệ sang đồng Việt Nam.',
      ),
      wrong(
        'context',
        '我想买一张机票。',
        'Wǒ xiǎng mǎi yì zhāng jīpiào.',
        'Tôi muốn mua một vé máy bay.',
        'Đây là quầy đổi tiền, không bán vé. Hãy nói bạn muốn đổi tiền gì.',
      ),
      wrong(
        'polite',
        '我没有钱，给我钱。',
        'Wǒ méiyǒu qián, gěi wǒ qián.',
        'Tôi không có tiền, đưa tiền cho tôi.',
        'Đòi tiền như vậy vừa sai ý vừa thiếu lịch sự. Hãy nói bạn muốn đổi tiền gì sang tiền gì.',
      ),
    ),
    other(
      '对不起，我们没有越南盾，可以换美元。',
      'Duìbuqǐ, wǒmen méiyǒu Yuènán dùn, kěyǐ huàn Měiyuán.',
      'Xin lỗi, chúng tôi không có đồng Việt Nam, có thể đổi đô la Mỹ.',
    ),
    you(
      zh('那换美元吧。', 'Nà huàn Měiyuán ba.', 'Vậy đổi đô la Mỹ nhé.'),
      wrong(
        'context',
        '那我不回越南了。',
        'Nà wǒ bù huí Yuènán le.',
        'Vậy tôi không về Việt Nam nữa.',
        'Không có đồng Việt Nam thì đổi đô la Mỹ, không cần bỏ chuyến bay. Hãy đồng ý đổi đô la Mỹ.',
      ),
      wrong(
        'meaning',
        '美元是什么颜色？',
        'Měiyuán shì shénme yánsè?',
        'Đô la Mỹ màu gì?',
        'Câu hỏi này không liên quan. Nhân viên đề nghị đổi đô la Mỹ — hãy đồng ý.',
      ),
    ),
    other('您要换多少？', 'Nín yào huàn duōshao?', 'Anh/chị muốn đổi bao nhiêu?'),
    you(
      zh('七百块人民币。', 'Qībǎi kuài rénmínbì.', 'Bảy trăm nhân dân tệ.'),
      wrong(
        'meaning',
        '七点。',
        'Qī diǎn.',
        '7 giờ.',
        'Nhân viên hỏi số tiền, không hỏi giờ. Hãy nói số tiền muốn đổi.',
      ),
      wrong(
        'meaning',
        '七百个人。',
        'Qībǎi ge rén.',
        'Bảy trăm người.',
        'Hãy nói số tiền (块人民币), không phải số người.',
      ),
    ),
    other(
      '好的，请给我您的护照。',
      'Hǎo de, qǐng gěi wǒ nín de hùzhào.',
      'Vâng, xin cho tôi hộ chiếu của anh/chị.',
    ),
    you(
      zh('给您。', 'Gěi nín.', 'Gửi chị.'),
      wrong(
        'context',
        '我的护照很漂亮。',
        'Wǒ de hùzhào hěn piàoliang.',
        'Hộ chiếu của tôi rất đẹp.',
        'Nhân viên cần hộ chiếu để đổi tiền, không hỏi hộ chiếu đẹp không. Hãy đưa hộ chiếu.',
      ),
      wrong(
        'polite',
        '我不给你护照。',
        'Wǒ bù gěi nǐ hùzhào.',
        'Tôi không đưa chị hộ chiếu.',
        'Đổi tiền ở sân bay cần hộ chiếu; từ chối như vậy là thiếu lịch sự.',
      ),
    ),
    other(
      '这是一百美元，请拿好。',
      'Zhè shì yìbǎi Měiyuán, qǐng ná hǎo.',
      'Đây là một trăm đô la Mỹ, xin cầm cẩn thận.',
    ),
  ],
  words: [
    zh('换', 'huàn', 'đổi'),
    zh('人民币', 'rénmínbì', 'nhân dân tệ'),
    zh('越南盾', 'Yuènán dùn', 'đồng Việt Nam'),
    zh('美元', 'Měiyuán', 'đô la Mỹ'),
    zh('护照', 'hùzhào', 'hộ chiếu'),
    zh('拿', 'ná', 'cầm, lấy'),
  ],
  moves: [],
};

/** V26-64 — Sân bay stage 3 (new): a SIM card with data that also works in Vietnam. */
const SIM_CARD: StoryStageScript = {
  context:
    'Bạn muốn có một thẻ điện thoại vào được mạng, dùng được cả khi về Việt Nam. Bạn tới quầy bán thẻ SIM trong sảnh.',
  lines: [
    other('您好，需要什么？', 'Nín hǎo, xūyào shénme?', 'Xin chào, anh/chị cần gì?'),
    you(
      zh(
        '我想买一张电话卡，在越南也能上网。',
        'Wǒ xiǎng mǎi yì zhāng diànhuàkǎ, zài Yuènán yě néng shàngwǎng.',
        'Tôi muốn mua một thẻ điện thoại, ở Việt Nam cũng lên mạng được.',
      ),
      wrong(
        'context',
        '我想买一张火车票。',
        'Wǒ xiǎng mǎi yì zhāng huǒchēpiào.',
        'Tôi muốn mua một vé tàu.',
        'Đây là quầy bán thẻ điện thoại, không bán vé tàu. Hãy nói bạn cần thẻ điện thoại.',
      ),
      wrong(
        'meaning',
        '我想卖我的手机。',
        'Wǒ xiǎng mài wǒ de shǒujī.',
        'Tôi muốn bán điện thoại của tôi.',
        '卖 là bán, 买 là mua. Bạn muốn mua thẻ điện thoại.',
      ),
    ),
    other(
      '有。这张卡七天，一百块。',
      'Yǒu. Zhè zhāng kǎ qī tiān, yìbǎi kuài.',
      'Có. Thẻ này dùng bảy ngày, một trăm đồng.',
    ),
    you(
      zh(
        '七天可以。有多少流量？',
        'Qī tiān kěyǐ. Yǒu duōshao liúliàng?',
        'Bảy ngày được. Có bao nhiêu dung lượng mạng?',
      ),
      wrong(
        'meaning',
        '七天以前是星期几？',
        'Qī tiān yǐqián shì xīngqī jǐ?',
        'Bảy ngày trước là thứ mấy?',
        'Nhân viên nói thẻ dùng được bảy ngày. Hãy hỏi thẻ có bao nhiêu dung lượng.',
      ),
      wrong(
        'context',
        '一百块太便宜了，我不买。',
        'Yìbǎi kuài tài piányi le, wǒ bù mǎi.',
        'Một trăm đồng rẻ quá, tôi không mua.',
        'Rẻ thì không phải lý do để không mua. Hãy hỏi thêm về dung lượng mạng.',
      ),
    ),
    other('流量没有限制。', 'Liúliàng méiyǒu xiànzhì.', 'Dung lượng không giới hạn.'),
    you(
      zh('太好了，我买一张。', 'Tài hǎo le, wǒ mǎi yì zhāng.', 'Tuyệt quá, tôi mua một thẻ.'),
      wrong(
        'meaning',
        '你买一张吧。',
        'Nǐ mǎi yì zhāng ba.',
        'Chị mua một thẻ đi.',
        'Người mua là bạn, không phải nhân viên. Hãy nói bạn mua một thẻ.',
      ),
      wrong(
        'context',
        '我没有手机。',
        'Wǒ méiyǒu shǒujī.',
        'Tôi không có điện thoại.',
        'Bạn mua thẻ để lắp vào điện thoại của mình. Hãy nói bạn mua một thẻ.',
      ),
    ),
    other('请给我看一下护照。', 'Qǐng gěi wǒ kàn yíxià hùzhào.', 'Xin cho tôi xem hộ chiếu.'),
    you(
      zh('好的，这是我的护照。', 'Hǎo de, zhè shì wǒ de hùzhào.', 'Vâng, đây là hộ chiếu của tôi.'),
      wrong(
        'meaning',
        '这是我的电话。',
        'Zhè shì wǒ de diànhuà.',
        'Đây là điện thoại của tôi.',
        'Nhân viên cần xem hộ chiếu để bán thẻ, không phải điện thoại.',
      ),
      wrong(
        'polite',
        '为什么？我不给。',
        'Wèishénme? Wǒ bù gěi.',
        'Tại sao? Tôi không đưa.',
        'Ở Trung Quốc mua thẻ SIM phải xuất trình hộ chiếu; từ chối như vậy là thiếu lịch sự.',
      ),
    ),
    other(
      '好了，卡已经放进您的手机了。',
      'Hǎo le, kǎ yǐjīng fàng jìn nín de shǒujī le.',
      'Xong rồi, thẻ đã lắp vào điện thoại của anh/chị.',
    ),
  ],
  words: [
    zh('电话卡', 'diànhuàkǎ', 'thẻ điện thoại, thẻ SIM'),
    zh('上网', 'shàngwǎng', 'lên mạng'),
    zh('张', 'zhāng', 'tấm, chiếc (lượng từ)'),
    zh('流量', 'liúliàng', 'dung lượng mạng'),
    zh('限制', 'xiànzhì', 'giới hạn'),
    zh('已经', 'yǐjīng', 'đã'),
  ],
  moves: [],
};

/** V26-64 — Sân bay stage 4 (new): passport control before the flight. */
const BORDER: StoryStageScript = {
  context: 'Đến giờ lên máy bay, bạn tới quầy kiểm tra xuất cảnh.',
  lines: [
    other(
      '您好，请出示您的护照和登机牌。',
      'Nín hǎo, qǐng chūshì nín de hùzhào hé dēngjīpái.',
      'Xin chào, xin xuất trình hộ chiếu và thẻ lên máy bay.',
    ),
    you(
      zh(
        '好的，这是我的护照和登机牌。',
        'Hǎo de, zhè shì wǒ de hùzhào hé dēngjīpái.',
        'Vâng, đây là hộ chiếu và thẻ lên máy bay của tôi.',
      ),
      wrong(
        'meaning',
        '这是我的电话卡。',
        'Zhè shì wǒ de diànhuàkǎ.',
        'Đây là thẻ điện thoại của tôi.',
        'Nhân viên cần hộ chiếu và thẻ lên máy bay, không phải thẻ điện thoại.',
      ),
      wrong(
        'polite',
        '我没有，你找吧。',
        'Wǒ méiyǒu, nǐ zhǎo ba.',
        'Tôi không có, anh tự tìm đi.',
        'Trả lời như vậy là thiếu lịch sự. Hãy đưa hộ chiếu và thẻ lên máy bay.',
      ),
    ),
    other('您去哪儿？', 'Nín qù nǎr?', 'Anh/chị đi đâu?'),
    you(
      zh('我回河内。', 'Wǒ huí Hénèi.', 'Tôi về Hà Nội.'),
      wrong(
        'context',
        '我去火车站。',
        'Wǒ qù huǒchēzhàn.',
        'Tôi đi ga tàu.',
        'Bạn đang ở sân bay, sắp bay về Hà Nội. Hãy nói nơi bạn bay tới.',
      ),
      wrong(
        'meaning',
        '我从河内来。',
        'Wǒ cóng Hénèi lái.',
        'Tôi từ Hà Nội đến.',
        '从……来 là từ đâu đến. Nhân viên hỏi bạn đi đâu: 回河内.',
      ),
    ),
    other('您在中国做什么？', 'Nín zài Zhōngguó zuò shénme?', 'Anh/chị ở Trung Quốc làm gì?'),
    you(
      zh('我在北京学习汉语。', 'Wǒ zài Běijīng xuéxí Hànyǔ.', 'Tôi học tiếng Trung ở Bắc Kinh.'),
      wrong(
        'context',
        '我在飞机上。',
        'Wǒ zài fēijī shang.',
        'Tôi ở trên máy bay.',
        'Nhân viên hỏi bạn làm gì ở Trung Quốc. Hãy nói bạn học tiếng Trung.',
      ),
      wrong(
        'polite',
        '我不告诉你。',
        'Wǒ bú gàosu nǐ.',
        'Tôi không nói cho anh biết.',
        'Ở quầy xuất cảnh phải trả lời câu hỏi của nhân viên; từ chối như vậy là thiếu lịch sự.',
      ),
    ),
    other('好的，请看这里。', 'Hǎo de, qǐng kàn zhèlǐ.', 'Vâng, xin nhìn vào đây.'),
    you(
      zh('好的。', 'Hǎo de.', 'Vâng.'),
      wrong(
        'context',
        '这里没有人。',
        'Zhèlǐ méiyǒu rén.',
        'Ở đây không có ai.',
        'Nhân viên mời bạn nhìn vào máy chụp ảnh. Hãy đồng ý và nhìn vào đó.',
      ),
      wrong(
        'polite',
        '我不想看。',
        'Wǒ bù xiǎng kàn.',
        'Tôi không muốn nhìn.',
        'Đây là bước kiểm tra bắt buộc; từ chối như vậy là thiếu lịch sự.',
      ),
    ),
    other(
      '可以了。祝您一路平安！',
      "Kěyǐ le. Zhù nín yílù píng'ān!",
      'Được rồi. Chúc anh/chị thượng lộ bình an!',
    ),
  ],
  words: [
    zh('出示', 'chūshì', 'xuất trình'),
    zh('登机牌', 'dēngjīpái', 'thẻ lên máy bay'),
    zh('河内', 'Hénèi', 'Hà Nội'),
    zh('学习', 'xuéxí', 'học'),
    zh('一路平安', "yílù píng'ān", 'thượng lộ bình an'),
  ],
  moves: [],
};

export const STATION_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      STATION_SCRIPTS,
      'ga-tau-san-bay-1',
      'Bạn đang ở ga Bắc Kinh và muốn mua vé tàu đi Thượng Hải vào ngày mai.',
    ),
    stage(
      STATION_SCRIPTS,
      'ga-tau-san-bay-3',
      'Sáng hôm sau, bạn tới ga để đi Thượng Hải — nhưng đã quá giờ mà tàu vẫn chưa tới. Bạn hỏi nhân viên ở cửa soát vé.',
    ),
    BOARDING,
  ],
  interludes: [
    { after: 1, steps: steps('nextMorning') },
    { after: 2, steps: steps('trainArrives') },
  ],
};

export const AIRPORT_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      STATION_SCRIPTS,
      'ga-tau-san-bay-2',
      'Bạn tới sân bay Bắc Kinh để bay về Hà Nội. Bạn kéo vali tới quầy làm thủ tục bay.',
    ),
    EXCHANGE,
    SIM_CARD,
    BORDER,
  ],
  interludes: [
    { after: 1, steps: steps('checkBag') },
    { after: 2, steps: steps('pocketCash') },
    { after: 3, steps: steps('newSim') },
  ],
};

/** By topic, for `STORY_SCRIPTS`. */
export const TOPIC_STORY_SCRIPTS: Readonly<Record<string, StoryScript>> = {
  'sieu-thi-cho': MARKET_STORY_SCRIPT,
  'tra-sua-ca-phe': DRINKS_STORY_SCRIPT,
  'di-lai': TRAVEL_STORY_SCRIPT,
  'benh-vien': CLINIC_STORY_SCRIPT,
  'ngan-hang-buu-dien': BANK_STORY_SCRIPT,
  'ga-tau-san-bay': STATION_STORY_SCRIPT,
  'san-bay': AIRPORT_STORY_SCRIPT,
};
