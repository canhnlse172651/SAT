import { formatNumber } from '@sat/shared';

/** Exact wording of S32 and T29 (spec 024 §7 "Câu chữ giao diện"). */
export const TEMPLE_TEXT = {
  name: 'Chùa',
  title: 'Chùa · 寺庙 sìmiào',
  back: 'Quay lại',
  hall: 'Chánh điện',
  mine: 'Lời cầu nguyện của tôi',
  // bottom panel (REQ-4 – REQ-6)
  hallLine: 'Chạm một bồ đoàn trống để ngồi xuống lạy Phật.',
  sit: 'Ngồi vào bồ đoàn',
  bow: 'Lạy Phật',
  pray: 'Cầu nguyện',
  offer: 'Cúng dường',
  standUp: 'Đứng dậy',
  seatTaken: 'Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.',
  full: 'Các bồ đoàn đều đã có người ngồi. Bạn vẫn có thể lạy Phật, cầu nguyện và cúng dường khi đứng.',
  // prayer box (REQ-7)
  prayTitle: 'Cầu nguyện',
  prayField: 'Lời cầu nguyện của bạn',
  prayPlaceholder: 'Viết lời cầu nguyện của bạn…',
  counter: (n: number): string => `${n}/500`,
  today: (k: number): string => `Hôm nay: ${k}/10 lời cầu nguyện`,
  teacherReads: 'Giáo viên của bạn đọc được lời cầu nguyện này. Học viên khác không đọc được.',
  cancel: 'Hủy',
  send: 'Gửi lời cầu nguyện',
  empty: 'Hãy viết lời cầu nguyện trước khi gửi.',
  discardQ: 'Bỏ lời cầu nguyện đang viết?',
  keepWriting: 'Tiếp tục viết',
  discard: 'Bỏ',
  sent: 'Lời cầu nguyện của bạn đã được gửi.',
  sendFailed: 'Chưa gửi được lời cầu nguyện. Vui lòng thử lại.',
  limit: 'Hôm nay bạn đã gửi đủ 10 lời cầu nguyện. Hãy quay lại vào ngày mai.',
  // my prayers (AC-8.4, AC-8.5)
  more: 'Xem thêm',
  close: 'Đóng',
  none: 'Bạn chưa gửi lời cầu nguyện nào.',
  mineFailed: 'Không tải được lời cầu nguyện. Vui lòng thử lại.',
  // offering (REQ-9, REQ-10)
  offerTitle: 'Cúng dường',
  balance: (n: number): string => `Số dư: ${formatNumber(n)} xu`,
  offered: (t: number): string => `Bạn đã cúng dường tổng cộng ${formatNumber(t)} xu`,
  quick: (a: number): string => `${formatNumber(a)} xu`,
  other: 'Số xu khác',
  noRefund: 'Xu cúng dường được trừ khỏi ví và không được hoàn lại.',
  offerButton: (a: number | null): string =>
    a === null ? 'Cúng dường' : `Cúng dường ${formatNumber(a)} xu`,
  amountRule: 'Số xu phải là số nguyên từ 10 đến 100.000 xu.',
  notEnough: (s: number): string => `Bạn không đủ xu. Số dư: ${formatNumber(s)} xu.`,
  tooPoor: 'Bạn chưa đủ xu để cúng dường. Chơi trò chơi để nhận thêm xu.',
  confirmTitle: 'Xác nhận cúng dường',
  confirmLine: (a: number): string =>
    `Bạn cúng dường ${formatNumber(a)} xu. Xu đã cúng dường không được hoàn lại.`,
  confirm: 'Xác nhận',
  thanks: (a: number): string =>
    `Bạn đã cúng dường ${formatNumber(a)} xu. Cảm ơn tấm lòng của bạn.`,
  insufficient: (a: number): string => `Bạn không đủ xu để cúng dường ${formatNumber(a)} xu.`,
  offerFailed: 'Chưa cúng dường được. Vui lòng thử lại.',
  // screen reader, load error (AC-15.2, AC-1.6)
  bowed: 'Bạn đã lạy Phật.',
  seated: 'Bạn đã ngồi vào bồ đoàn.',
  loadFailed: 'Không tải được Chùa. Vui lòng thử lại.',
  retry: 'Thử lại',
  // one device at a time (AC-11.6)
  elsewhere: 'Bạn đang ở chùa trên một thẻ hoặc thiết bị khác.',
  useHere: 'Dùng ở đây',
  sceneLabel: (area: string): string => `Khung cảnh 3D: ${area}`,
} as const;

/** Exact wording of T29 (spec 024 §7 "T29", "T29 — quản lý"). */
export const PRAYERS_TEXT = {
  title: 'Lời cầu nguyện',
  intro:
    'Lời cầu nguyện học viên gửi ở Chùa trong mục Giải trí. Học viên được báo trước rằng giáo viên đọc được lời cầu nguyện.',
  total: (n: number): string => `Tổng: ${formatNumber(n)} lời cầu nguyện`,
  unread: (u: number): string => `Chưa đọc: ${formatNumber(u)}`,
  found: (m: number): string => `Tìm thấy ${formatNumber(m)} lời cầu nguyện`,
  colTime: 'Thời gian',
  colStudent: 'Học viên',
  colText: 'Lời cầu nguyện',
  colStatus: 'Trạng thái',
  empty: 'Chưa có lời cầu nguyện nào. Học viên gửi lời cầu nguyện ở Chùa trong mục Giải trí.',
  loadFailed: 'Không tải được danh sách lời cầu nguyện. Vui lòng thử lại.',
  retry: 'Thử lại',
  search: 'Tìm theo nội dung hoặc tên học viên',
  student: 'Học viên',
  allStudents: 'Tất cả học viên',
  from: 'Từ ngày',
  to: 'Đến ngày',
  noMatch: 'Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc.',
  clear: 'Xóa bộ lọc',
  badRange: 'Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.',
  unreadLabel: 'Chưa đọc',
  readLabel: 'Đã đọc',
  markRead: 'Đánh dấu đã đọc',
  markUnread: 'Đánh dấu chưa đọc',
  markFailed: 'Chưa lưu được trạng thái. Vui lòng thử lại.',
} as const;
