import { CONV_TOPICS, QUIZ_NAME, type ConvTopicId, type DestinationId } from '@sat/shared';
import { SCREENS } from '../../app/screens';

/** S26 "Giải trí" and the S27 lobby paths (019). */
export const VILLAGE_PATH = SCREENS.find((s) => s.id === 'S26')?.path ?? '/giai-tri';
export const lobbyPath = (slug: GameSlug): string => `${VILLAGE_PATH}/${slug}`;
export const RUN_PATH = SCREENS.find((s) => s.id === 'S23')?.path ?? '/tu-hoc/tro-choi/luot-choi';
export const QUIZ_PATH =
  SCREENS.find((s) => s.id === 'S25')?.path ?? '/tu-hoc/tro-choi/ai-la-trieu-phu';

export type ItemId =
  | 'runner'
  | 'quiz'
  | 'store'
  | 'soon1'
  | 'soon2'
  | 'soon3'
  | 'lucky'
  | `conv${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;
export type GameSlug = 'chay-cung-chibi' | 'ai-la-trieu-phu';
export type ItemKind = 'game' | 'store' | 'soon' | 'lucky' | 'topic';

export interface VillageItem {
  id: ItemId;
  name: string;
  kind: ItemKind;
  description: string;
  /** Lobby slug of a game (S27). */
  slug?: GameSlug;
  /** 022: the conversation topic a building of Phố giao tiếp opens (S29). */
  topic?: ConvTopicId;
}

/** §7 "Công trình trên bản đồ", verbatim and in order (AC-4.2, AC-8.1, AC-11.1). */
export const VILLAGE_ITEMS: readonly VillageItem[] = [
  {
    id: 'runner',
    name: 'Chạy cùng chibi',
    kind: 'game',
    description: 'Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu.',
    slug: 'chay-cung-chibi',
  },
  {
    id: 'quiz',
    name: QUIZ_NAME,
    kind: 'game',
    description: 'Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3.',
    slug: 'ai-la-trieu-phu',
  },
  {
    id: 'store',
    name: 'Cửa hàng',
    kind: 'store',
    description: 'Mua trang bị cho nhân vật của bạn bằng xu.',
  },
  {
    id: 'soon1',
    name: 'Sắp ra mắt',
    kind: 'soon',
    description: 'Trò chơi mới đang được chuẩn bị.',
  },
  {
    id: 'soon2',
    name: 'Sắp ra mắt',
    kind: 'soon',
    description: 'Trò chơi mới đang được chuẩn bị.',
  },
  {
    id: 'soon3',
    name: 'Sắp ra mắt',
    kind: 'soon',
    description: 'Trò chơi mới đang được chuẩn bị.',
  },
  // 021 AC-2.1, AC-2.3: building #7 — after every 019 building (list, 2D cards, raising of the floating names)
  {
    id: 'lucky',
    name: 'Cửa hàng số may mắn',
    kind: 'lucky',
    description: 'Chọn số may mắn bằng tiếng Trung, quay số lúc 20:00 mỗi ngày.',
  },
  // 022 AC-2.1, AC-2.4: the 8 topic buildings of Phố giao tiếp (#8 – #15), §7 order, after every 019 / 021 building
  ...CONV_TOPICS.map(
    (t): VillageItem => ({
      id: `conv${t.n}` as ItemId,
      name: t.name,
      kind: 'topic',
      description: t.description,
      topic: t.id,
    }),
  ),
];

/** The game of a lobby slug, or null (unknown, "Sắp ra mắt" or the Store — AC-2.4). */
export function gameOf(slug: string | undefined): VillageItem | null {
  return VILLAGE_ITEMS.find((i) => i.kind === 'game' && i.slug === slug) ?? null;
}

/** Exact wording of S26 / S27 (019). */
export const VILLAGE_TEXT = {
  title: 'Giải trí',
  back: 'Quay lại',
  history: 'Lịch sử xu',
  zoomIn: 'Phóng to',
  zoomOut: 'Thu nhỏ',
  recenter: 'Về nhân vật',
  figureFailed: 'Không tải được nhân vật của bạn. Đang dùng nhân vật mặc định.',
  playing: 'Đang chơi dở',
  soon: 'Sắp ra mắt',
  soonNote: 'Trò chơi này sắp ra mắt. Hãy quay lại sau.',
  balanceFailed: 'Không tải được số dư.',
  retry: 'Thử lại',
  no3d: 'Thiết bị của bạn không hiển thị được bản đồ 3D. Bạn vẫn dùng được đầy đủ.',
  loading: (name: string): string => `Đang tải ${name}…`,
  loadFailed: (name: string): string => `Không tải được ${name}. Vui lòng thử lại.`,
  backToMap: 'Quay lại bản đồ',
  lobbyFailed: 'Không tải được thông tin trò chơi. Vui lòng thử lại.',
  play: 'Vào chơi',
  settings: 'Cài đặt',
  sound: 'Âm thanh',
  mode: 'Chế độ chơi',
  quizOpen: 'Bạn có một lượt đang chơi dở.',
  listLabel: 'Công trình trên bản đồ',
  directions: 'Chỉ đường',
} as const;

/** A "Chỉ đường" destination (019 REQ-14, §7 "Điểm đến chỉ đường"; V26-49: the short name, no description). */
export interface Destination {
  id: DestinationId;
  /** The short name of the menu row (§7 "Tên ngắn"). */
  name: string;
}

/**
 * §7 "Điểm đến chỉ đường", verbatim and in order (AC-14.2, NFR-10; V26-50): "Khu trò chơi" — the games merged into one
 * destination, the same words as the lot's signboard —, "Cửa hàng", then three places of the park.
 */
export const DESTINATIONS: readonly Destination[] = [
  { id: 'gate', name: 'Khu trò chơi' },
  { id: 'store', name: 'Cửa hàng' },
  { id: 'plaza', name: 'Quảng trường' },
  { id: 'bridge', name: 'Hồ và cầu gỗ' },
  { id: 'gazebo', name: 'Chòi nghỉ mát' },
  // 021 AC-2.5: row #6, the lucky number shop's door
  { id: 'lucky', name: 'Số may mắn' },
  // 022 AC-2.6: row #7, the head of Phố giao tiếp
  { id: 'talk', name: 'Phố giao tiếp' },
];

/** The accessible name of a building: name, description and its chip (AC-11.1; 022 AC-2.2 "{x}/3" of a topic). */
export function itemLabel(item: VillageItem, playing: boolean, badge?: string): string {
  const chip = item.id === 'quiz' && playing ? ` ${VILLAGE_TEXT.playing}` : '';
  // 022: "{x}/3" of a topic, or the story label of Nhà hàng (AC-14.1)
  const topic = item.kind === 'topic' && badge !== undefined ? ` ${badge}` : '';
  return `${item.name}${topic}. ${item.description}${chip}`;
}

/**
 * Focus an element once the page settled (NFR-6): retried for up to 1 s while nothing else holds the focus, since a
 * returning page mounts lazily and its labels appear after the first paint.
 */
export function focusSoon(find: () => HTMLElement | null | undefined): void {
  const until = Date.now() + 1000;
  const tick = () => {
    const el = find();
    if (el && el.isConnected) {
      el.focus();
      if (document.activeElement === el) return;
    }
    if (Date.now() < until) window.setTimeout(tick, 60);
  };
  tick();
}
