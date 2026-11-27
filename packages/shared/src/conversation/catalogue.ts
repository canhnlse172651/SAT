/**
 * Module 022 — Giao tiếp hằng ngày: the fixed catalogue of 8 topics (spec §7 "Chủ đề và tình huống", verbatim; AC-11.1):
 * topics 2 – 8 have 3 situations each (S30); topic 1 "Nhà hàng" has 5, the stages of the 3D room S31 (`story.ts`), each
 * learnt on its own since the owner's decision of 2026-11-27 (one situation per session, chosen on S29). Pure
 * data, the same for every workspace; the scripts live in the topic files (`SCRIPTS`, `RESTAURANT_STORY_SCRIPT`).
 */

export const CONV_TOPIC_IDS = [
  'nha-hang',
  'khach-san',
  'sieu-thi-cho',
  'tra-sua-ca-phe',
  'di-lai',
  'benh-vien',
  'ngan-hang-buu-dien',
  'ga-tau-san-bay',
] as const;
export type ConvTopicId = (typeof CONV_TOPIC_IDS)[number];

/** A role of a situation: Vietnamese name, Hanzi, pinyin ("Phục vụ · 服务员 fúwùyuán"). */
export interface ConvRole {
  name: string;
  hanzi: string;
  pinyin: string;
}

export interface ConvSituation {
  /** `<topic>-<k>` (topics 2 – 8), `nha-hang-c<k>` for the restaurant's situations (= the S31 stages). */
  id: string;
  /** 1 – 3 (topics 2 – 8), 1 – 5 (Nhà hàng). */
  k: number;
  name: string;
  hanzi: string;
  pinyin: string;
  level: 1 | 2 | 3;
  /** "Vai của bạn". */
  you: string;
  other: ConvRole;
  /** Shown on S29. */
  goal: string;
}

export interface ConvTopic {
  id: ConvTopicId;
  /** 1 – 8, §7 order. */
  n: number;
  name: string;
  hanzi: string;
  pinyin: string;
  description: string;
  /** The situations listed on S29, each learnt on its own: 3 (topics 2 – 8), 5 (Nhà hàng). */
  situations: readonly ConvSituation[];
  /** Nhà hàng: its situations are played in the 3D dining room S31 (one stage each) instead of S30. */
  story?: true;
}

export const convRole = (name: string, hanzi: string, pinyin: string): ConvRole => ({
  name,
  hanzi,
  pinyin,
});
const RECEPTION = convRole('Lễ tân', '前台', 'qiántái');
const SHOP_STAFF = convRole('Nhân viên quán', '店员', 'diànyuán');
const STAFF = (name: string) => convRole(name, '工作人员', 'gōngzuò rényuán');
const WAITER = convRole('Phục vụ', '服务员', 'fúwùyuán');

type Row = Omit<ConvSituation, 'id' | 'k'>;
function topic(
  id: ConvTopicId,
  n: number,
  name: string,
  hanzi: string,
  pinyin: string,
  description: string,
  rows: readonly Row[],
  story?: true,
): ConvTopic {
  // Nhà hàng's ids name the S31 stage (`nha-hang-c<k>`), so they never meet rows stored before V26-55
  const situations = rows.map((r, i) => ({
    ...r,
    id: story ? `${id}-c${i + 1}` : `${id}-${i + 1}`,
    k: i + 1,
  }));
  return story
    ? { id, n, name, hanzi, pinyin, description, situations, story }
    : { id, n, name, hanzi, pinyin, description, situations };
}

/** Nhà hàng: the 5 stages of the S31 room (`story.ts` STORY_STAGES — names, levels and speakers kept equal by a test). */
const RESTAURANT_ROWS: readonly Row[] = [
  {
    name: 'Vào quán và gọi món',
    hanzi: '进门点菜',
    pinyin: 'jìn mén diǎn cài',
    level: 2,
    you: 'Khách',
    other: WAITER,
    goal: 'Báo số người, xem thực đơn, gọi món và đồ uống.',
  },
  {
    name: 'Gọi thêm và đổi món',
    hanzi: '加菜和换菜',
    pinyin: 'jiā cài hé huàn cài',
    level: 3,
    you: 'Khách',
    other: WAITER,
    goal: 'Báo món quá cay, xin đổi món, gọi thêm cơm và một đôi đũa.',
  },
  {
    name: 'Trò chuyện với đầu bếp',
    hanzi: '和厨师聊天',
    pinyin: 'hé chúshī liáotiān',
    level: 2,
    you: 'Khách',
    other: convRole('Đầu bếp', '厨师', 'chúshī'),
    goal: 'Khen món ăn, nói mình mới tới lần đầu và mình là người Việt Nam.',
  },
  {
    name: 'Thanh toán',
    hanzi: '买单',
    pinyin: 'mǎidān',
    level: 2,
    you: 'Khách',
    other: convRole('Thu ngân', '收银员', 'shōuyínyuán'),
    goal: 'Tính tiền ở quầy, hỏi tổng tiền và nhờ gói phần sủi cảo còn lại.',
  },
  {
    name: 'Ra về',
    hanzi: '离开餐厅',
    pinyin: 'líkāi cāntīng',
    level: 2,
    you: 'Khách',
    other: WAITER,
    goal: 'Nhận hộp sủi cảo ở cửa, cảm ơn và chào phục vụ.',
  },
];

export const CONV_TOPICS: readonly ConvTopic[] = [
  topic(
    'nha-hang',
    1,
    'Nhà hàng',
    '餐厅',
    'cāntīng',
    'Vào quán, gọi món, đổi món, trò chuyện với đầu bếp, thanh toán và ra về.',
    RESTAURANT_ROWS, // owner decision 2026-11-27: one situation (= one S31 stage) per session
    true,
  ),
  topic(
    'khach-san',
    2,
    'Khách sạn',
    '酒店',
    'jiǔdiàn',
    'Nhận phòng, báo phòng có vấn đề và trả phòng.',
    [
      {
        name: 'Nhận phòng',
        hanzi: '入住',
        pinyin: 'rùzhù',
        level: 2,
        you: 'Khách',
        other: RECEPTION,
        goal: 'Báo đã đặt phòng, đưa hộ chiếu, hỏi tầng và giờ ăn sáng.',
      },
      {
        name: 'Báo phòng có vấn đề',
        hanzi: '房间有问题',
        pinyin: 'fángjiān yǒu wèntí',
        level: 3,
        you: 'Khách',
        other: RECEPTION,
        goal: 'Báo điều hòa hỏng, xin thêm khăn tắm, hỏi mật khẩu Wi-Fi.',
      },
      {
        name: 'Trả phòng',
        hanzi: '退房',
        pinyin: 'tuìfáng',
        level: 3,
        you: 'Khách',
        other: RECEPTION,
        goal: 'Trả phòng, thanh toán, gửi hành lý và nhờ gọi taxi.',
      },
    ],
  ),
  topic(
    'sieu-thi-cho',
    3,
    'Siêu thị & chợ',
    '超市和市场',
    'chāoshì hé shìchǎng',
    'Tìm hàng, hỏi giá, mặc cả và thanh toán.',
    [
      {
        name: 'Tìm hàng trong siêu thị',
        hanzi: '在超市找东西',
        pinyin: 'zài chāoshì zhǎo dōngxi',
        level: 1,
        you: 'Khách hàng',
        other: convRole('Nhân viên siêu thị', '店员', 'diànyuán'),
        goal: 'Hỏi chỗ bán sữa, hoa quả và hỏi giá.',
      },
      {
        name: 'Hỏi giá và mặc cả',
        hanzi: '问价和讲价',
        pinyin: 'wèn jià hé jiǎngjià',
        level: 2,
        you: 'Khách hàng',
        other: convRole('Người bán hàng', '老板', 'lǎobǎn'),
        goal: 'Hỏi giá theo cân, mặc cả và mua đúng số lượng.',
      },
      {
        name: 'Thanh toán ở quầy',
        hanzi: '在收银台付钱',
        pinyin: 'zài shōuyíntái fù qián',
        level: 2,
        you: 'Khách hàng',
        other: convRole('Thu ngân', '收银员', 'shōuyínyuán'),
        goal: 'Trả lời về thẻ thành viên, túi và trả tiền bằng điện thoại.',
      },
    ],
  ),
  topic(
    'tra-sua-ca-phe',
    4,
    'Trà sữa & cà phê',
    '奶茶店和咖啡馆',
    'nǎichádiàn hé kāfēiguǎn',
    'Gọi đồ uống theo ý mình: cỡ, đường, đá, mang đi.',
    [
      {
        name: 'Gọi trà sữa',
        hanzi: '点奶茶',
        pinyin: 'diǎn nǎichá',
        level: 2,
        you: 'Khách',
        other: SHOP_STAFF,
        goal: 'Chọn cỡ, độ ngọt, đá, thêm trân châu và mang đi.',
      },
      {
        name: 'Gọi cà phê',
        hanzi: '点咖啡',
        pinyin: 'diǎn kāfēi',
        level: 1,
        you: 'Khách',
        other: SHOP_STAFF,
        goal: 'Gọi cà phê nóng hoặc đá, hỏi giá và trả tiền.',
      },
      {
        name: 'Đồ uống bị làm nhầm',
        hanzi: '饮料做错了',
        pinyin: 'yǐnliào zuòcuò le',
        level: 3,
        you: 'Khách',
        other: SHOP_STAFF,
        goal: 'Lịch sự báo đồ uống bị làm nhầm và nhờ làm lại.',
      },
    ],
  ),
  topic(
    'di-lai',
    5,
    'Đi lại & hỏi đường',
    '出行和问路',
    'chūxíng hé wèn lù',
    'Hỏi đường, đi taxi và đi tàu điện ngầm.',
    [
      {
        name: 'Hỏi đường',
        hanzi: '问路',
        pinyin: 'wèn lù',
        level: 1,
        you: 'Người hỏi đường',
        other: convRole('Người qua đường', '路人', 'lùrén'),
        goal: 'Hỏi ga tàu điện ngầm ở đâu, hiểu chỉ đường và hỏi có xa không.',
      },
      {
        name: 'Đi taxi',
        hanzi: '打车',
        pinyin: 'dǎchē',
        level: 2,
        you: 'Hành khách',
        other: convRole('Tài xế', '司机', 'sījī'),
        goal: 'Nói nơi muốn đến, nhờ dừng ở cổng và trả tiền.',
      },
      {
        name: 'Đi tàu điện ngầm',
        hanzi: '坐地铁',
        pinyin: 'zuò dìtiě',
        level: 2,
        you: 'Hành khách',
        other: STAFF('Nhân viên ga'),
        goal: 'Hỏi đi tuyến nào, đổi tuyến ở đâu, mua vé và đi mấy ga.',
      },
    ],
  ),
  topic(
    'benh-vien',
    6,
    'Bệnh viện & nhà thuốc',
    '医院和药店',
    'yīyuàn hé yàodiàn',
    'Đặt lịch khám, tả triệu chứng và mua thuốc.',
    [
      {
        name: 'Đặt lịch khám',
        hanzi: '预约看病',
        pinyin: 'yùyuē kàn bìng',
        level: 2,
        you: 'Người gọi điện',
        other: STAFF('Nhân viên bệnh viện'),
        goal: 'Gọi điện đặt lịch khám, chọn ngày giờ, đọc tên và số điện thoại.',
      },
      {
        name: 'Khám bệnh',
        hanzi: '看医生',
        pinyin: 'kàn yīshēng',
        level: 3,
        you: 'Bệnh nhân',
        other: convRole('Bác sĩ', '医生', 'yīshēng'),
        goal: 'Tả triệu chứng, nói bị từ khi nào và hỏi cách uống thuốc.',
      },
      {
        name: 'Mua thuốc',
        hanzi: '买药',
        pinyin: 'mǎi yào',
        level: 2,
        you: 'Khách hàng',
        other: convRole('Dược sĩ', '药师', 'yàoshī'),
        goal: 'Tả triệu chứng cảm, ho, hỏi một ngày uống mấy lần.',
      },
    ],
  ),
  topic(
    'ngan-hang-buu-dien',
    7,
    'Ngân hàng & bưu điện',
    '银行和邮局',
    'yínháng hé yóujú',
    'Đổi tiền, làm thẻ ngân hàng và gửi bưu kiện.',
    [
      {
        name: 'Đổi tiền',
        hanzi: '换钱',
        pinyin: 'huàn qián',
        level: 2,
        you: 'Khách hàng',
        other: STAFF('Nhân viên ngân hàng'),
        goal: 'Đổi tiền sang nhân dân tệ, hỏi tỷ giá và đếm lại tiền.',
      },
      {
        name: 'Làm thẻ ngân hàng',
        hanzi: '办银行卡',
        pinyin: 'bàn yínhángkǎ',
        level: 3,
        you: 'Khách hàng',
        other: STAFF('Nhân viên ngân hàng'),
        goal: 'Làm thẻ ngân hàng, đưa giấy tờ, đọc số điện thoại.',
      },
      {
        name: 'Gửi bưu kiện',
        hanzi: '寄包裹',
        pinyin: 'jì bāoguǒ',
        level: 2,
        you: 'Khách hàng',
        other: STAFF('Nhân viên bưu điện'),
        goal: 'Gửi đồ về Việt Nam, nói đồ trong hộp, chọn gửi nhanh.',
      },
    ],
  ),
  topic(
    'ga-tau-san-bay',
    8,
    'Ga tàu & sân bay',
    '火车站和机场',
    'huǒchēzhàn hé jīchǎng',
    'Mua vé tàu, làm thủ tục bay và hỏi khi bị trễ.',
    [
      {
        name: 'Mua vé tàu',
        hanzi: '买火车票',
        pinyin: 'mǎi huǒchēpiào',
        level: 2,
        you: 'Hành khách',
        other: convRole('Nhân viên bán vé', '售票员', 'shòupiàoyuán'),
        goal: 'Mua vé tàu đi Thượng Hải ngày mai, chọn giờ và chỗ ngồi.',
      },
      {
        name: 'Làm thủ tục bay',
        hanzi: '办登机手续',
        pinyin: 'bàn dēngjī shǒuxù',
        level: 3,
        you: 'Hành khách',
        other: STAFF('Nhân viên sân bay'),
        goal: 'Đưa hộ chiếu, chọn ghế cạnh cửa sổ, gửi hành lý, hỏi cửa lên máy bay.',
      },
      {
        name: 'Tàu bị trễ',
        hanzi: '火车晚点了',
        pinyin: 'huǒchē wǎndiǎn le',
        level: 3,
        you: 'Hành khách',
        other: STAFF('Nhân viên ga'),
        goal: 'Hỏi vì sao tàu chưa tới, giờ đi mới và chỗ ngồi chờ.',
      },
    ],
  ),
];

/** The situations of the topic; `k` is 1-based. */
export function convSituationOf(topicId: string, k: number): ConvSituation | undefined {
  return convTopic(topicId)?.situations.find((s) => s.k === k);
}

export function convTopic(id: string): ConvTopic | undefined {
  return CONV_TOPICS.find((t) => t.id === id);
}

export function convSituation(id: string): ConvSituation | undefined {
  for (const t of CONV_TOPICS) {
    const s = t.situations.find((x) => x.id === id);
    if (s) return s;
  }
  return undefined;
}

/** The topic of a situation id (`<topic>-<k>`). */
export function convTopicOf(situationId: string): ConvTopic | undefined {
  return CONV_TOPICS.find((t) => t.situations.some((s) => s.id === situationId));
}
