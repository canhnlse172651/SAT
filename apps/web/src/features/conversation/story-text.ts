import { STORY_ROLES, type StoryRoleId } from '@sat/shared';
import { SCREENS } from '../../app/screens';

/** S31 — the 3D dining room where Nhà hàng's situations are learnt, one per session (`?tinh-huong=<k>`). */
export const RESTAURANT_PATH = SCREENS.find((s) => s.id === 'S31')?.path ?? '/giai-tri/nha-hang';

/** Wording of S31 (022 §7 "Câu chữ giao diện", V26-55; one situation per session since 2026-11-27). */
export const STORY_TEXT = {
  title: 'Nhà hàng',
  titleHan: '餐厅',
  titlePy: 'cāntīng',
  situationOf: (k: number, n: number) => `Tình huống ${k}/${n}`,
  history: 'Lịch sử hội thoại',
  options: 'Tùy chọn',
  close: 'Đóng',
  restartItem: 'Học lại tình huống này',
  restartTitle: 'Học lại tình huống này?',
  restartBody: 'Phần đang học sẽ không được lưu.',
  restart: 'Học lại',
  cancel: 'Hủy',
  you: 'Bạn',
  talk: 'Nói chuyện',
  stageHead: (s: number, name: string) => `Tình huống ${s} · ${name}`,
  next: (role: string, meet: string) => `Tiếp theo: nói chuyện với ${role} ở ${meet}.`,
  talkTo: (role: string) => `Nói chuyện với ${role}`,
  walking: (role: string) => `Đang đi tới ${role}…`,
  arrived: (meet: string) => `Đã tới ${meet}.`,
  wrongPerson: (role: string) => `Bây giờ hãy nói chuyện với ${role}.`,
  situationDone: (name: string) => `Đã xong tình huống: ${name}`,
  doneToday: (b: number) => `Hôm nay đã hoàn thành · Lần tốt nhất: ${b} lỗi`,
  bestBefore: (b: number) => `Lần tốt nhất: ${b} lỗi`,
  unsaved: 'Chưa lưu được tiến độ. Đang thử lại…',
  listenOption: (k: number) => `Nghe phương án ${k}`,
  leaveTitle: 'Rời tình huống?',
  leaveBody: 'Lần học này sẽ không được lưu.',
  no3d: 'Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ.',
  sceneName: (at: string, role: string, meet: string) =>
    `Nhà hàng. Bạn đang ở ${at}. Tiếp theo: ${role} ở ${meet}.`,
  inRoom: 'Trong phòng ăn',
  // review
  finished: (name: string) => `Bạn đã hoàn thành tình huống ${name}!`,
  nextSituation: 'Tình huống tiếp theo',
  toTopic: 'Về Nhà hàng',
} as const;

/** The name over a bubble / history line: "Bạn" or the role (AC-17.1). */
export const speakerName = (who: 'you' | StoryRoleId): string =>
  who === 'you' ? STORY_TEXT.you : STORY_ROLES[who].name;
