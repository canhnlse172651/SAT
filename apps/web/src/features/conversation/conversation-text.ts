import { SCREENS } from '../../app/screens';

const S30 = SCREENS.find((s) => s.id === 'S30')?.path ?? '/giai-tri/giao-tiep/:topic';

/** S30 of a topic: its conversation (V26-58 — the old S29 path; old situation links forward here, AC-3.1, AC-3.4). */
export const topicPath = (topic: string): string => S30.replace(':topic', topic);

/** Exact wording of S30 (022 §7 "Câu chữ giao diện"). */
export const CONV_TEXT = {
  back: 'Quay lại',
  done: (x: number) => `Đã hoàn thành ${x}/3 tình huống`,
  completed: 'Đã hoàn thành',
  best: (b: number) => `Lần tốt nhất: ${b} lỗi`,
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
  // V26-58: the choice turn and the follow-up turn
  choosePrompt: 'Chọn việc bạn muốn làm.',
  morePrompt: 'Làm thêm việc khác hoặc chào ra về.',
  goodbye: 'Ra về',
  doneBadge: (b: number) => `Đã hoàn thành · Lần tốt nhất: ${b} lỗi`,
  branchDone: (name: string, k: number) => `Đã xong tình huống ${name} · ${k} lỗi`,
  // review
  review: 'Tổng kết',
  finished: (n: number, topic: string) => `Bạn đã hoàn thành ${n} tình huống ở ${topic}!`,
  mistakes: (k: number) => `Số lỗi lần này: ${k}`,
  branchResult: (name: string, k: number, b: number) =>
    `${name}: ${k} lỗi · Lần tốt nhất: ${b} lỗi`,
  models: 'Câu mẫu',
  words: 'Từ mới',
  opening: 'Mở đầu',
  toMap: 'Về bản đồ',
  unsaved: 'Chưa lưu được kết quả lần này. Đang thử lại…',
  // leave
  leaveTitle: 'Rời cuộc hội thoại?',
  leaveBody:
    'Phần đang học của tình huống này sẽ không được lưu. Các tình huống đã xong vẫn được giữ.',
  stay: 'Ở lại',
  leave: 'Rời đi',
  // errors
  loadFailed: 'Không tải được nội dung. Vui lòng thử lại.',
  retry: 'Thử lại',
  ended: 'Đã tới câu cuối của lần ghé.',
} as const;
