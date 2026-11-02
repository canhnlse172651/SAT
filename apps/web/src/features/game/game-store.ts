import {
  type CoinTransactionDto,
  GAME_MESSAGES,
  GAME_RULES,
  type GameHome,
  type GameMode,
  type HskBand,
  type RunStarted,
  coinHistorySchema,
  gameHomeSchema,
  runStartedSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

/** Copy of S22 that the spec words but `@sat/shared` does not carry (page-only). */
export const S22_TEXT = {
  loadError: 'Không tải được thông tin trò chơi. Vui lòng thử lại.',
  noWords: 'Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau.',
  notEnough: 'Chưa đủ từ',
  no3d: 'Thiết bị của bạn không chạy được trò chơi 3D. Hãy dùng Chế độ đơn giản.',
  motion: 'Trò chơi 3D có chuyển động liên tục. Bạn có thể dùng Chế độ đơn giản.',
  startFailed: 'Không bắt đầu được lượt chơi. Vui lòng thử lại.',
} as const;

/** "Lịch sử xu" copy (AC-8.5; the load error is page-only). */
export const HISTORY_TEXT = {
  empty: 'Chưa có giao dịch nào. Chơi một lượt để nhận xu đầu tiên.',
  loadError: 'Không tải được lịch sử xu. Vui lòng thử lại.',
} as const;

interface GameState {
  status: Status;
  home: GameHome | null;
  /** The level picked in "Cấp HSK" (AC-2.2). */
  level: HskBand;
  starting: boolean;
  startError: string | null;
  /** The run S23 plays (kept in memory only; S23 without it goes back to S22). */
  run: RunStarted | null;
  /** "Lịch sử xu" (AC-8.4): read fresh on every open. */
  historyStatus: Status;
  history: CoinTransactionDto[];
  loadHistory: () => Promise<void>;
  load: () => Promise<void>;
  setLevel: (level: HskBand) => void;
  /**
   * Starts a run; true when S23 can open (AC-4.1, AC-12.2); a 429 keeps the HV on S22 (AC-7.10). `onStarted` runs once
   * the server started it, before S23 switches to it (the slow-device switch ends the 3D run there — AC-12.7).
   */
  start: (mode: GameMode, sound: boolean, onStarted?: () => void) => Promise<boolean>;
}

/** The last level played when still playable, else the first playable one, else HSK 1 (AC-2.2). */
function pickLevel(home: GameHome): HskBand {
  const playable = home.levels.filter((l) => l.playable).map((l) => l.level);
  if (home.lastLevel !== null && playable.includes(home.lastLevel)) return home.lastLevel;
  return playable[0] ?? 1;
}

/** 017 S22 "Trò chơi" (REQ-2) and the run handed to S23. */
export const useGameStore = create<GameState>()((set, get) => ({
  status: 'idle',
  home: null,
  level: 1,
  starting: false,
  startError: null,
  run: null,
  historyStatus: 'idle',
  history: [],
  loadHistory: async () => {
    set({ historyStatus: 'loading' });
    try {
      const { items } = coinHistorySchema.parse(await apiRequest<unknown>('/game/transactions'));
      set({ historyStatus: 'ok', history: items });
    } catch {
      set({ historyStatus: 'error' });
    }
  },
  load: async () => {
    set({ status: 'loading' });
    try {
      const home = gameHomeSchema.parse(await apiRequest<unknown>('/game'));
      set({ status: 'ok', home, level: pickLevel(home) });
    } catch {
      set({ status: 'error' });
    }
  },
  setLevel: (level) => set({ level, startError: null }),
  start: async (mode, sound, onStarted) => {
    set({ starting: true, startError: null });
    try {
      const run = runStartedSchema.parse(
        await apiRequest<unknown>('/game/runs', {
          method: 'POST',
          body: JSON.stringify({ mode, level: get().level, sound }),
        }),
      );
      onStarted?.();
      set({ starting: false, run });
      return true;
    } catch (err) {
      const tooMany = err instanceof ApiError && err.status === 429;
      set({
        starting: false,
        startError: tooMany ? GAME_MESSAGES.tooManyStarts : S22_TEXT.startFailed,
      });
      // a level that lost its words since S22 loaded: refresh the levels
      if (err instanceof ApiError && err.status === 409) void get().load();
      return false;
    }
  },
}));

/** "Hôm nay: {x}/{giới hạn} xu" (AC-2.1). */
export const todayLine = (earned: number, cap: number = GAME_RULES.dailyCap): string =>
  `Hôm nay: ${earned}/${cap} xu`;
