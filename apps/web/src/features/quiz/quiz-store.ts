import {
  GAME_ERROR_CODES,
  type HskBand,
  MC_LINES,
  OPTION_LETTERS,
  QUIZ_ERROR_CODES,
  QUIZ_MESSAGES,
  QUIZ_RULE_STEPS,
  type QuizLobby,
  type QuizRoundView,
  betProblem,
  parseBetInput,
  quizLobbySchema,
  quizRoundViewSchema,
  quizStatusSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { useMissionsStore } from '../missions/missions-store';
import { ApiError, apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';
export type QuizPanel = 'rules' | 'bet' | 'question' | 'result';

const SOUND_KEY = 'sat.quiz.sound';

/** AC-13.1, AC-13.4: off until the HV turns it on on this device. */
export function readSoundChoice(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === '1';
  } catch {
    return false;
  }
}

function saveSoundChoice(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? '1' : '0');
  } catch {
    // private window: the choice lasts for this page only
  }
}

interface QuizState {
  status: Status;
  lobby: QuizLobby | null;
  round: QuizRoundView | null;
  /** `performance.now()` when `round` arrived: the countdown runs from its `remainingMs` (NFR-4). */
  receivedAt: number;
  panel: QuizPanel;
  /** Rules step 0 – 7 (AC-2.1). */
  step: number;
  level: HskBand;
  betText: string;
  betError: string | null;
  /** Refusal or failure of the last "Xác nhận cược" (AC-4.4, AC-4.5, AC-4.7, AC-11.7). */
  betNotice: string | null;
  confirmOpen: boolean;
  betting: boolean;
  /** One request id per confirmation, kept for a retry of the same bet (AC-4.6). */
  requestId: string | null;
  /** Chosen option waiting for the system's grading (NFR-3: shown at once). */
  pending: number | null;
  /** AC-8.3: the answer that could not be sent, for "Thử lại". */
  failedAnswer: { i: number; choice: number | null } | null;
  fiftyFailed: boolean;
  /** AC-17.6: "Bỏ qua câu hỏi" could not reach the system. */
  skipFailed: boolean;
  mc: string;
  sound: boolean;
  /** S22: the HV has a round in progress ("Đang chơi dở", AC-1.6); null until known. */
  playing: boolean | null;
  loadPlaying: () => Promise<void>;
  /** Every opening of S25 starts from the rules (AC-1.2, AC-2.4); the sound choice stays. */
  reset: () => void;
  load: (open: boolean) => Promise<void>;
  nextStep: () => void;
  prevStep: () => void;
  reviewRules: () => void;
  setLevel: (level: HskBand) => void;
  setBetText: (text: string) => void;
  askConfirm: () => void;
  cancelConfirm: () => void;
  confirmBet: () => Promise<void>;
  answer: (choice: number | null) => Promise<void>;
  retryAnswer: () => Promise<void>;
  next: () => Promise<void>;
  ready: (audio: boolean) => Promise<void>;
  fifty: () => Promise<void>;
  skip: () => Promise<void>;
  quit: () => Promise<void>;
  showResult: () => void;
  playAgain: () => void;
  setSound: (on: boolean) => void;
}

const letter = (i: number) => OPTION_LETTERS[i] ?? 'A';

/** The MC line after a graded question (§7): the round's end wins over right / wrong (AC-10.1, AC-10.2). */
function gradedLine(view: QuizRoundView): string {
  if (view.status === 'won') return MC_LINES.win(view.result?.payout ?? view.bet * 3);
  if (view.status === 'lost') return MC_LINES.lose(view.i + 1);
  const g = view.question.graded;
  if (!g) return MC_LINES.question(view.i + 1);
  if (g.result === 'correct') return MC_LINES.right;
  if (g.result === 'skipped') return MC_LINES.skip(letter(g.correctIndex));
  return g.result === 'timeout'
    ? MC_LINES.timeout(letter(g.correctIndex))
    : MC_LINES.wrong(letter(g.correctIndex));
}

/** The last level played when still playable, else the first playable one, else HSK 1 (AC-3.2). */
function pickLevel(lobby: QuizLobby, wanted: HskBand | null): HskBand {
  const playable = lobby.levels.filter((l) => l.playable).map((l) => l.level);
  if (wanted !== null && playable.includes(wanted)) return wanted;
  return playable[0] ?? 1;
}

const roundPath = (view: QuizRoundView, action: string) =>
  `/game/quiz/rounds/${view.roundId}/${action}`;

/**
 * When the last answer of the system arrived — taken before it is parsed, so the countdown (NFR-4) starts from the
 * system's moment, not from after the parsing and the store update (perf plan 7: on a slow phone that lag was > 1 s).
 */
let arrivedAt: number | null = null;
const arrived = <T>(value: T): T => {
  arrivedAt = performance.now();
  return value;
};

const post = async (path: string, body?: unknown): Promise<QuizRoundView> =>
  quizRoundViewSchema.parse(
    arrived(
      await apiRequest<unknown>(path, {
        method: 'POST',
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    ),
  );

/** 018 S25 "AI là triệu phú": panels, bet, round as the system sees it, MC line and sound choice. */
export const useQuizStore = create<QuizState>()((set, get) => {
  /** A fresh view of the round from the system. */
  const take = (round: QuizRoundView, mc?: string) => {
    const at = arrivedAt ?? performance.now();
    arrivedAt = null;
    set({ round, receivedAt: at, pending: null, ...(mc ? { mc } : {}) });
  };

  const initial = {
    status: 'idle' as Status,
    lobby: null,
    round: null,
    receivedAt: 0,
    panel: 'rules' as QuizPanel,
    step: 0,
    level: 1 as HskBand,
    betText: '',
    betError: null,
    betNotice: null,
    confirmOpen: false,
    betting: false,
    requestId: null,
    pending: null,
    failedAnswer: null,
    fiftyFailed: false,
    skipFailed: false,
    mc: QUIZ_RULE_STEPS[0]?.title ?? '',
  };

  return {
    ...initial,
    sound: readSoundChoice(),
    playing: null,
    loadPlaying: async () => {
      try {
        const { open } = quizStatusSchema.parse(await apiRequest<unknown>('/game/quiz/status'));
        set({ playing: open });
      } catch {
        set({ playing: null });
      }
    },
    reset: () => set({ ...initial, sound: readSoundChoice() }),

    load: async (open) => {
      set({ status: 'loading' });
      try {
        const lobby = quizLobbySchema.parse(
          arrived(await apiRequest<unknown>(`/game/quiz${open ? '?open=1' : ''}`)),
        );
        const level = pickLevel(lobby, get().lobby ? get().level : lobby.lastLevel);
        set({ status: 'ok', lobby, level });
        if (!open) return;
        const round = lobby.round;
        if (round?.status === 'active') {
          // AC-11.4: straight back into the round, never the rules or the bet
          take(round, MC_LINES.resume);
          set({ panel: 'question' });
        } else if (round) {
          // AC-11.6: a round that ended away, shown once
          take(round, gradedLine(round));
          set({ panel: 'result' });
        } else if (get().panel !== 'bet') {
          set({ panel: 'rules', step: 0, mc: QUIZ_RULE_STEPS[0]?.title ?? '' });
        }
      } catch {
        set({ status: 'error' });
      }
    },

    nextStep: () => {
      const step = get().step;
      if (step >= QUIZ_RULE_STEPS.length - 1) {
        // AC-2.3: only "Tiếp" on step 8 opens the bet
        set({ panel: 'bet', mc: MC_LINES.bet, betNotice: null });
        return;
      }
      set({ step: step + 1, mc: QUIZ_RULE_STEPS[step + 1]?.title ?? '' });
    },
    prevStep: () => {
      const step = Math.max(0, get().step - 1);
      set({ step, mc: QUIZ_RULE_STEPS[step]?.title ?? '' });
    },
    reviewRules: () => set({ panel: 'rules', step: 0, mc: QUIZ_RULE_STEPS[0]?.title ?? '' }),

    setLevel: (level) => set({ level, requestId: null, betNotice: null }),
    setBetText: (betText) => set({ betText, betError: null, requestId: null }),

    askConfirm: () => {
      const balance = get().lobby?.balance ?? 0;
      const problem = betProblem(parseBetInput(get().betText), balance);
      if (problem) {
        set({ betError: problem });
        return;
      }
      set({
        confirmOpen: true,
        betNotice: null,
        requestId: get().requestId ?? crypto.randomUUID(),
      });
    },
    cancelConfirm: () => set({ confirmOpen: false }),

    confirmBet: async () => {
      const bet = parseBetInput(get().betText);
      const { level, requestId, betting } = get();
      if (bet === null || !requestId || betting) return;
      set({ betting: true });
      try {
        const round = await post('/game/quiz/rounds', {
          level,
          bet,
          sound: get().sound,
          requestId,
        });
        take(round, MC_LINES.question(round.i + 1));
        set({
          betting: false,
          confirmOpen: false,
          panel: 'question',
          requestId: null,
          betText: '',
          failedAnswer: null,
          fiftyFailed: false,
          skipFailed: false,
        });
      } catch (err) {
        set({ betting: false, confirmOpen: false });
        if (!(err instanceof ApiError)) {
          set({ betNotice: QUIZ_MESSAGES.betFailed });
          return;
        }
        if (err.code === QUIZ_ERROR_CODES.ROUND_OPEN) {
          // AC-11.7: the open round of another tab or device
          set({ betNotice: QUIZ_MESSAGES.roundOpen, requestId: null });
          await get().load(true);
          return;
        }
        if (err.code === GAME_ERROR_CODES.INSUFFICIENT_COINS) {
          set({ betNotice: QUIZ_MESSAGES.insufficient, requestId: null });
        } else if (err.code === GAME_ERROR_CODES.NOT_ENOUGH_WORDS) {
          set({ betNotice: QUIZ_MESSAGES.notEnoughWords, requestId: null });
        } else {
          set({ betNotice: QUIZ_MESSAGES.betFailed });
          return;
        }
        // refresh the balance and the levels (AC-4.4, AC-4.5)
        await get().load(false);
      }
    },

    answer: async (choice) => {
      const round = get().round;
      if (!round || round.status !== 'active' || round.question.graded || get().pending !== null)
        return;
      if (choice !== null && round.question.hidden.includes(choice)) return;
      set({ pending: choice ?? -1, failedAnswer: null });
      try {
        const view = await post(roundPath(round, 'answers'), { i: round.i, choice });
        const gradedNow = view.question.graded !== null && view.i === round.i;
        take(view, gradedNow || view.status !== 'active' ? gradedLine(view) : undefined);
        // 023 AC-12.1: a right answer may complete "Trả lời đúng 5 câu trong AI là triệu phú"
        if (gradedNow) void useMissionsStore.getState().check();
      } catch (err) {
        // AC-8.3: nothing marked; "Thử lại" resends the same answer
        if (err instanceof ApiError && err.status === 404) throw err;
        set({ pending: null, failedAnswer: { i: round.i, choice } });
      }
    },
    retryAnswer: async () => {
      const failed = get().failedAnswer;
      if (failed) await get().answer(failed.choice);
    },

    next: async () => {
      const round = get().round;
      if (!round || round.status !== 'active') return;
      try {
        const view = await post(roundPath(round, 'next'), { sound: get().sound });
        take(view, view.i !== round.i ? MC_LINES.question(view.i + 1) : undefined);
        // the AC-11.7 notice belongs to the question the round was resumed at
        set({ failedAnswer: null, fiftyFailed: false, skipFailed: false, betNotice: null });
      } catch {
        await get().load(true);
      }
    },

    ready: async (audio) => {
      const round = get().round;
      if (!round?.question.pendingAudio) return;
      try {
        take(await post(roundPath(round, 'ready'), { i: round.i, audio }));
      } catch {
        await get().load(true);
      }
    },

    fifty: async () => {
      const round = get().round;
      if (!round || round.fiftyUsed || round.question.graded) return;
      set({ fiftyFailed: false });
      try {
        const view = await post(roundPath(round, 'fifty'), { i: round.i });
        take(view, view.fiftyUsed && !round.fiftyUsed ? MC_LINES.fifty : undefined);
      } catch {
        // AC-9.4: 4 options kept, 50:50 still usable
        set({ fiftyFailed: true });
      }
    },

    skip: async () => {
      const round = get().round;
      if (!round || round.skipUsed || round.question.graded || get().pending !== null) return;
      set({ skipFailed: false });
      try {
        const view = await post(roundPath(round, 'skip'), { i: round.i });
        // AC-17.1: the MC names the right answer; a skip at question 20 ends the round (AC-10.2, AC-10.7)
        const endedNow = view.i === round.i && view.question.graded !== null;
        take(view, endedNow || view.status !== 'active' ? gradedLine(view) : undefined);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) throw err;
        // AC-17.6: the question stays open, its clock running, the skip still unused
        set({ skipFailed: true });
      }
    },

    quit: async () => {
      const round = get().round;
      if (!round) return;
      const view = await post(roundPath(round, 'quit'));
      take(view, gradedLine(view));
      set({ panel: 'result' });
    },

    showResult: () => set({ panel: 'result' }),

    playAgain: () => {
      // AC-10.6: straight to the bet, level of the round just played, amount empty
      const round = get().round;
      set({
        panel: 'bet',
        mc: MC_LINES.bet,
        betText: '',
        betError: null,
        betNotice: null,
        requestId: null,
        round: null,
        ...(round ? { level: round.level } : {}),
      });
      void get().load(false);
    },

    setSound: (on) => {
      saveSoundChoice(on);
      set({ sound: on });
    },
  };
});
