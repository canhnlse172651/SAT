/**
 * 022 V26-61 — the lines of the 3D stories of topics 3 – 8 (spec §7 "Câu chuyện của chủ đề 2 – 8"): each stage is its
 * situation word for word, with the stage context rewritten for the place and the time of the story and only the minimal
 * edits of §7 "Chỉnh sửa khi nối tình huống" (4 · stage 3: 五分糖; 6 · stage 3: a headache and a slight fever — plus, found
 * while chaining, the pharmacist's 治咳嗽的 → 治感冒的). Interludes are scripted moves without lines. Every rewritten
 * context and edited line is reviewed by the Chinese teacher before release (AC-11.12, NFR-4).
 */
import type { ConvLine, ConvScript, Zh } from './rules.js';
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

export const STATION_STORY_SCRIPT: StoryScript = {
  stages: [
    stage(
      STATION_SCRIPTS,
      'ga-tau-san-bay-1',
      'Bạn đang ở nhà ga Bắc Kinh và muốn đi tàu đi Thượng Hải vào ngày mai.',
    ),
    stage(
      STATION_SCRIPTS,
      'ga-tau-san-bay-3',
      'Sáng hôm sau, bạn tới ga để đi Thượng Hải — nhưng đã quá giờ mà tàu vẫn chưa tới. Bạn hỏi nhân viên ở cửa soát vé.',
    ),
    stage(
      STATION_SCRIPTS,
      'ga-tau-san-bay-2',
      'Một tuần sau, đi Thượng Hải về, bạn quay lại nhà ga để làm thủ tục bay về Hà Nội.',
    ),
  ],
  interludes: [
    { after: 1, steps: steps('nextMorning') },
    { after: 2, steps: steps('weekLater') },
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
};
