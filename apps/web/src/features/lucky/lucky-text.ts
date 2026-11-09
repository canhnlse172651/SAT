import { LUCKY_MESSAGES, LUCKY_NAME, formatNumber, luckyDayLabel } from '@sat/shared';
import { SCREENS } from '../../app/screens';

/** S28 path (021). */
export const LUCKY_PATH = SCREENS.find((s) => s.id === 'S28')?.path ?? '/giai-tri/so-may-man';

const xu = (n: number) => `${formatNumber(n)} xu`;

/** Exact wording of S28 (021 §7 "Câu chữ giao diện"). */
export const LUCKY_TEXT = {
  title: LUCKY_NAME,
  back: 'Quay lại',
  balance: (n: number) => `Số dư: ${xu(n)}`,
  history: 'Lịch sử quay số',
  rules: 'Cách chơi',
  drawAt: 'Quay số lúc 20:00',
  today: (day: string) => `Hôm nay · ${luckyDayLabel(day)}`,
  tomorrow: (day: string) => `Ngày mai · ${luckyDayLabel(day)}`,
  left: (hms: string) => `Còn ${hms}`,
  grid: 'Chọn số may mắn',
  chosen: (n: number, m: number) => `Đã chọn ${n}/${m}`,
  total: (n: number) => `Tổng: ${xu(n * 100)}`,
  buy: 'Mua',
  limit: 'Mỗi lần quay số bạn chỉ mua được tối đa 10 số.',
  bought: (b: number) => `Bạn đã mua ${b}/10 số cho lần quay số này.`,
  full: 'Bạn đã mua đủ 10 số cho lần quay số này. Hãy chờ kết quả lúc 20:00.',
  needMore: (x: number) => `Bạn cần thêm ${formatNumber(x)} xu để mua các số đã chọn.`,
  needMin: 'Bạn cần ít nhất 100 xu để mua một số. Chơi trò chơi để nhận thêm xu.',
  stateChosen: 'Đã chọn',
  stateBought: 'Đã mua',
  win: 'Trúng',
  lose: 'Trượt',
  // confirmation
  confirmTitle: 'Xác nhận mua số',
  confirmDraw: (day: string) => `Lần quay số: 20:00 · ${luckyDayLabel(day)}`,
  confirmSum: (n: number) => `${n} số × 100 xu = ${xu(n * 100)}`,
  confirmPrize: 'Mỗi số trúng nhận 1.000 xu.',
  confirmNoRefund: 'Xu được trừ ngay khi xác nhận và không được hoàn lại.',
  cancel: 'Hủy',
  confirm: 'Xác nhận mua',
  // purchase results
  done: (n: number, day: string) => `Đã mua ${n} số cho lần quay số 20:00 · ${luckyDayLabel(day)}.`,
  insufficient: LUCKY_MESSAGES.insufficient,
  alreadyBought: LUCKY_MESSAGES.alreadyBought,
  limitLeft: LUCKY_MESSAGES.limit,
  closed: LUCKY_MESSAGES.closed,
  failed: 'Chưa mua được. Vui lòng thử lại.',
  // my tickets
  mine: 'Vé của tôi',
  mineDraw: (day: string) => `Lần quay số 20:00 · ${luckyDayLabel(day)}`,
  mineSum: (b: number) => `${b}/10 số · ${xu(b * 100)}`,
  mineNone: 'Bạn chưa mua số nào cho lần quay số này.',
  // latest result
  latest: 'Kết quả mới nhất',
  latestDraw: (day: string) => `Quay số 20:00 · ${luckyDayLabel(day)}`,
  winners: 'Số trúng thưởng',
  yours: 'Số của bạn',
  wonLine: (k: number) => `Bạn trúng ${k} số: +${xu(k * 1000)}`,
  lostLine: 'Lần này bạn chưa trúng số nào.',
  noneLine: 'Bạn không mua số nào ở lần quay số này.',
  drawing: 'Đang quay số…',
  firstDraw: (day: string) =>
    `Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · ${luckyDayLabel(day)}.`,
  late: (hhmm: string, date: string) => `Quay muộn lúc ${hhmm} ngày ${date}`,
  // result box
  resultTitle: (day: string) => `Kết quả quay số 20:00 · ${luckyDayLabel(day)}`,
  congrats: (k: number) => `Chúc mừng! Bạn trúng ${k} số.`,
  credited: (k: number) => `+${xu(k * 1000)} đã được cộng vào ví.`,
  nextTime: 'Lần này bạn chưa trúng số nào. Chúc bạn may mắn lần sau!',
  close: 'Đóng',
  // history
  historyWon: (k: number) => `+${xu(k * 1000)}`,
  historyLost: 'Không trúng',
  historyNone: 'Bạn không mua số nào.',
  historyEmpty: 'Chưa có lần quay số nào.',
  // rules
  rulesOk: 'Tôi đã hiểu',
  rulesLines: [
    'Chọn từ 1 đến 10 số trong 100 số may mắn viết bằng chữ Hán. Mỗi số giá 100 xu.',
    'Mỗi ngày lúc 20:00, hệ thống quay ngẫu nhiên 10 số trúng thưởng. Mọi học viên của giáo viên bạn có cùng kết quả.',
    'Mỗi số bạn mua trùng với một số trúng thưởng nhận 1.000 xu (gấp 10 lần giá số). Xu thưởng được cộng tự động vào ví.',
    'Số mua từ 20:00 trở đi thuộc lần quay số ngày hôm sau. Mỗi lần quay số bạn mua tối đa 10 số, mỗi số một lần.',
    'Xu đã dùng để mua số không được hoàn lại. Cửa hàng số may mắn chỉ dùng xu trong trò chơi, không dùng tiền thật.',
  ],
  // load error
  loadFailed: 'Không tải được Cửa hàng số may mắn. Vui lòng thử lại.',
  retry: 'Thử lại',
  resultShown: 'Đã có kết quả quay số.',
} as const;
