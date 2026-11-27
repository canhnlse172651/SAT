import { SCREENS } from '../../app/screens';

const S29 = SCREENS.find((s) => s.id === 'S29')?.path ?? '/giai-tri/giao-tiep/:topic';
const S31 = SCREENS.find((s) => s.id === 'S31')?.path ?? '/giai-tri/nha-hang';

/** The query of S31 naming the restaurant situation (= stage) to learn: `?tinh-huong=<k>`. */
export const RESTAURANT_SITUATION_PARAM = 'tinh-huong';

/** S29 of a topic, S30 of a situation (`k` = 1 – 3). */
export const topicPath = (topic: string): string => S29.replace(':topic', topic);
export const scenePath = (topic: string, k: number): string => `${topicPath(topic)}/${k}`;
/** Where a situation is learnt: S30, or the 3D room S31 for Nhà hàng's (`k` = 1 – 5). */
export const situationPath = (topic: string, k: number): string =>
  topic === 'nha-hang' ? `${S31}?${RESTAURANT_SITUATION_PARAM}=${k}` : scenePath(topic, k);

/** Exact wording of S29 / S30 (022 §7 "Câu chữ giao diện"). */
export const CONV_TEXT = {
  back: 'Quay lại',
  // S29 index (owner 2026-11-27): today's status, 0 again at 00:00
  yourChibi: 'Nhân vật của bạn',
  listTitle: 'Các tình huống',
  doneToday: (x: number, n: number) => `Hôm nay đã hoàn thành ${x}/${n} tình huống`,
  doneTodayItem: 'Hôm nay: Đã hoàn thành',
  notYetToday: 'Hôm nay: Chưa học',
  resetNote: 'Trạng thái "Hôm nay" được làm mới lúc 00:00 mỗi ngày.',
  situation: (k: number) => `Tình huống ${k}`,
  level: (n: number) => `HSK ${n}`,
  role: (r: string) => `Vai của bạn: ${r}`,
  notYet: 'Chưa học',
  completed: 'Đã hoàn thành',
  best: (b: number) => `Lần tốt nhất: ${b} lỗi`,
  start: 'Bắt đầu',
  again: 'Học lại',
  // S30
  title: (situation: string, topic: string) => `${situation} · ${topic}`,
  turn: (i: number, n: number) => `Lượt ${i}/${n}`,
  pinyin: 'Pinyin',
  meaning: 'Nghĩa',
  autoRead: 'Tự động đọc',
  you: (role: string) => `Bạn · ${role}`,
  listen: 'Nghe',
  listenSlow: 'Nghe chậm',
  showMeaning: 'Xem nghĩa',
  right: 'Đúng',
  wrong: 'Chưa đúng',
  option: (k: number) => `Phương án ${k}`,
  toReview: 'Xem tổng kết',
  noVoice: 'Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.',
  speakFailed: 'Không đọc được câu này. Hãy thử lại.',
  // review
  review: 'Tổng kết',
  finished: (name: string) => `Bạn đã hoàn thành tình huống ${name}!`,
  mistakes: (k: number) => `Số lỗi lần này: ${k}`,
  models: 'Câu mẫu',
  words: 'Từ mới',
  next: 'Tình huống tiếp theo',
  toTopic: 'Về chủ đề',
  unsaved: 'Chưa lưu được kết quả lần này. Đang thử lại…',
  // leave
  leaveTitle: 'Rời tình huống?',
  leaveBody: 'Lần học này sẽ không được lưu.',
  stay: 'Ở lại',
  leave: 'Rời đi',
  // errors
  loadFailed: 'Không tải được nội dung. Vui lòng thử lại.',
  retry: 'Thử lại',
  ended: 'Đã tới câu cuối của tình huống.',
} as const;
