import { SCREENS } from '../../app/screens';

const S29 = SCREENS.find((s) => s.id === 'S29')?.path ?? '/giai-tri/giao-tiep/:topic';
/** The S29 address of a topic — its S31 story (V26-63: every topic is a 3D story). */
export const topicPath = (topic: string): string => S29.replace(':topic', topic);

/** Exact wording shared by the S31 stories (022 §7 "Câu chữ giao diện"). */
export const CONV_TEXT = {
  back: 'Quay lại',
  // review
  best: (b: number) => `Lần tốt nhất: ${b} lỗi`,
  again: 'Học lại',
  // dialogue
  turn: (i: number, n: number) => `Lượt ${i}/${n}`,
  pinyin: 'Pinyin',
  meaning: 'Nghĩa',
  autoRead: 'Tự động đọc',
  listen: 'Nghe',
  listenSlow: 'Nghe chậm',
  showMeaning: 'Xem nghĩa',
  right: 'Đúng',
  wrong: 'Chưa đúng',
  option: (k: number) => `Phương án ${k}`,
  toReview: 'Xem tổng kết',
  noVoice: 'Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.',
  speakFailed: 'Không đọc được câu này. Hãy thử lại.',
  review: 'Tổng kết',
  mistakes: (k: number) => `Số lỗi lần này: ${k}`,
  models: 'Câu mẫu',
  words: 'Từ mới',
  // leave
  stay: 'Ở lại',
  leave: 'Rời đi',
  // errors
  loadFailed: 'Không tải được nội dung. Vui lòng thử lại.',
  retry: 'Thử lại',
} as const;
