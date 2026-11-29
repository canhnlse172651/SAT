import { RESTAURANT_STORY, type StoryDef, storyRole } from '@sat/shared';
import { SCREENS } from '../../app/screens';

/** S31 — the restaurant story (V26-55). */
export const RESTAURANT_PATH = SCREENS.find((s) => s.id === 'S31')?.path ?? '/giai-tri/nha-hang';

/** Exact wording of S31 (022 §7 "Câu chữ giao diện", V26-55). */
export const STORY_TEXT = {
  title: 'Nhà hàng',
  titleHan: '餐厅',
  titlePy: 'cāntīng',
  stageOf: (s: number) => `Chặng ${s}/5`,
  history: 'Lịch sử hội thoại',
  options: 'Tùy chọn',
  close: 'Đóng',
  restartItem: 'Bắt đầu lại từ đầu',
  restartTitle: 'Bắt đầu lại từ đầu?',
  restartBody: 'Các chặng đã học trong lần này sẽ không được tính nữa.',
  restart: 'Bắt đầu lại',
  cancel: 'Hủy',
  you: 'Bạn',
  talk: 'Nói chuyện',
  stageHead: (s: number, name: string) => `Chặng ${s}/5 · ${name}`,
  next: (role: string, meet: string) => `Tiếp theo: nói chuyện với ${role} ở ${meet}.`,
  talkTo: (role: string) => `Nói chuyện với ${role}`,
  walking: (role: string) => `Đang đi tới ${role}…`,
  arrived: (meet: string) => `Đã tới ${meet}.`,
  wrongPerson: (role: string) => `Bây giờ hãy nói chuyện với ${role}.`,
  stageDone: (s: number, name: string) => `Đã xong chặng ${s}/5: ${name}`,
  resume: (s: number, name: string) => `Tiếp tục từ chặng ${s}/5: ${name}`,
  doneBefore: (b: number) => `Đã hoàn thành · Lần tốt nhất: ${b} lỗi`,
  unsaved: 'Chưa lưu được tiến độ. Đang thử lại…',
  listenOption: (k: number) => `Nghe phương án ${k}`,
  leaveTitle: 'Rời câu chuyện?',
  leaveBody: 'Phần đang học của chặng này sẽ không được lưu. Các chặng đã xong vẫn được giữ.',
  no3d: 'Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ.',
  sceneName: (at: string, role: string, meet: string) =>
    `Nhà hàng. Bạn đang ở ${at}. Tiếp theo: ${role} ở ${meet}.`,
  inRoom: 'Trong phòng ăn',
  // review
  finished: 'Bạn đã hoàn thành câu chuyện Nhà hàng!',
  stageMistakes: (s: number, name: string, k: number) => `Chặng ${s} · ${name}: ${k} lỗi`,
  stageTitle: (s: number, name: string) => `Chặng ${s} · ${name}`,
  toMap: 'Về bản đồ',
} as const;

/** The name over a bubble / history line: "Bạn" or the role (AC-17.1). */
export const speakerName = (who: string, def: StoryDef = RESTAURANT_STORY): string =>
  who === 'you' ? STORY_TEXT.you : storyRole(def, who).name;
