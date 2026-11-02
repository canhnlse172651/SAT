import {
  GAME_MESSAGES,
  type GameQuestion,
  type RunOutcome,
  type RunResultRequest,
  type RunStarted,
  runOutcomeSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { Engine, type EndReason } from './engine/engine';

type SubmitStatus = 'idle' | 'sending' | 'ok' | 'pending' | 'refused';

interface RunState {
  /** The run S23 plays; null on a deep link or a reload (S23 then goes back to S22, AC-1.3). */
  run: RunStarted | null;
  engine: Engine | null;
  submit: SubmitStatus;
  outcome: RunOutcome | null;
  /** The result body, kept for "Thử lại" with the same submissionId (AC-7.7). */
  body: RunResultRequest | null;
  /** "Âm thanh" (AC-6.1); off: listening questions come as meaning questions (AC-3.5). Remembered on the device. */
  sound: boolean;
  setSound: (on: boolean) => void;
  begin: (run: RunStarted, soundOn: () => boolean) => void;
  /** End the run (lives out or "Kết thúc lượt") and send its result once. */
  finish: (reason: EndReason) => Promise<void>;
  resend: () => Promise<void>;
  clear: () => void;
}

const is3dQuestion = (q: RunStarted['questions'][number]): q is GameQuestion => 'correct' in q;

const SOUND_KEY = 'sat.game.sound';
function readSound(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

/** 017 S23 (REQ-4, REQ-6, REQ-7): the engine of the current run and its result. */
export const useRunStore = create<RunState>()((set, get) => ({
  run: null,
  engine: null,
  submit: 'idle',
  outcome: null,
  body: null,
  sound: readSound(),
  setSound: (on) => {
    try {
      localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
    } catch {
      // private mode: the choice lasts for this page only
    }
    set({ sound: on });
  },
  begin: (run, soundOn) =>
    set({
      run,
      engine: new Engine(run.seed, run.questions.filter(is3dQuestion), soundOn),
      submit: 'idle',
      outcome: null,
      body: null,
    }),
  finish: async (reason) => {
    const { engine, run, body } = get();
    if (!engine || !run || body) return;
    engine.end(reason);
    const s = engine.state;
    const next: RunResultRequest = {
      submissionId: crypto.randomUUID(),
      endedAt: new Date().toISOString(),
      activeMs: Math.round(s.t),
      coins: s.coins,
      distance: Math.floor(s.distance),
      endReason: reason,
      answers: s.answers,
    };
    set({ body: next });
    await get().resend();
  },
  resend: async () => {
    const { run, body } = get();
    if (!run || !body) return;
    set({ submit: 'sending' });
    try {
      const outcome = runOutcomeSchema.parse(
        await apiRequest<unknown>(`/game/runs/${run.runId}/result`, {
          method: 'POST',
          body: JSON.stringify(body),
        }),
      );
      set({ submit: 'ok', outcome });
    } catch (err) {
      // a refusal (4xx other than 408 / 429) is final; anything else is retried (AC-7.6, AC-7.7)
      const final =
        err instanceof ApiError &&
        err.status >= 400 &&
        err.status < 500 &&
        ![408, 429].includes(err.status);
      set({ submit: final ? 'refused' : 'pending' });
    }
  },
  clear: () => set({ run: null, engine: null, submit: 'idle', outcome: null, body: null }),
}));

export const RUN_TEXT = {
  notRecorded: GAME_MESSAGES.notRecorded,
  saveFailed: GAME_MESSAGES.saveFailed,
} as const;
