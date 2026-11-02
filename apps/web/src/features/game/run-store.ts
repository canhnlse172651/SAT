import {
  type AnswerGraded,
  type AnswerRequest,
  type GameQuestion,
  type RunOutcome,
  type RunResultRequest,
  type RunStarted,
  answerGradedSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useSessionStore } from '../session/session-store';
import { Engine, type EndReason } from './engine/engine';
import { enqueue, send } from './outbox';

type SubmitStatus = 'idle' | 'sending' | 'ok' | 'pending' | 'refused';

/** What one Chế độ đơn giản answer came to (plan §4.2): graded, kept for "Thử lại", or the run is over. */
export type AnswerReply =
  { kind: 'graded'; graded: AnswerGraded } | { kind: 'retry' } | { kind: 'ended' };

interface RunState {
  /** The run S23 plays; null on a deep link or a reload (S23 then goes back to S22, AC-1.3). */
  run: RunStarted | null;
  engine: Engine | null;
  submit: SubmitStatus;
  outcome: RunOutcome | null;
  /** The result body, kept for "Thử lại" with the same submissionId (AC-7.7). */
  body: RunResultRequest | null;
  /** Chế độ đơn giản: the answers the server graded, in order (AC-12.2, AC-12.4). */
  graded: AnswerGraded[];
  /** "Âm thanh" (AC-6.1); off: listening questions come as meaning questions (AC-3.5). Remembered on the device. */
  sound: boolean;
  setSound: (on: boolean) => void;
  begin: (run: RunStarted, soundOn: () => boolean) => void;
  /** Chế độ đơn giản: no engine, the server grades each answer (AC-12.8). */
  beginSimple: (run: RunStarted) => void;
  /** One Chế độ đơn giản answer; "Thử lại" sends the same body again (AC-12.9). */
  answer: (body: AnswerRequest) => Promise<AnswerReply>;
  /** Chế độ đơn giản ends (question 10 or "Kết thúc lượt"): the result carries no answers, coins or distance. */
  finishSimple: (reason: 'simpleDone' | 'ended', activeMs: number) => Promise<void>;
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
  graded: [],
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
      graded: [],
    }),
  beginSimple: (run) =>
    set({ run, engine: null, submit: 'idle', outcome: null, body: null, graded: [] }),
  answer: async (body) => {
    const { run } = get();
    if (!run) return { kind: 'ended' };
    try {
      const graded = answerGradedSchema.parse(
        await apiRequest<unknown>(`/game/runs/${run.runId}/answers`, {
          method: 'POST',
          body: JSON.stringify(body),
        }),
      );
      // a resent index answers with its stored grading: count it once
      set((st) => ({ graded: [...st.graded.filter((g) => g.i !== graded.i), graded] }));
      return { kind: 'graded', graded };
    } catch (err) {
      // no response, 5xx, 408, 429 and 403 (the Origin check — a system fault) keep the question (AC-12.9); a 401 was
      // already handed to the global sign-in handler (AC-6.7)
      if (!(err instanceof ApiError)) return { kind: 'retry' };
      const s = err.status;
      if (s === 0 || s >= 500 || s === 408 || s === 429 || s === 403 || s === 401)
        return { kind: 'retry' };
      // 400 / 404 / 409 / 422: no longer this HV's active simple run — it ends without a result (AC-7.6)
      set({ submit: 'refused' });
      return { kind: 'ended' };
    }
  },
  finishSimple: async (reason, activeMs) => {
    const { run, body, submit } = get();
    if (!run || body || submit === 'refused') return;
    const next: RunResultRequest = {
      submissionId: crypto.randomUUID(),
      endedAt: new Date().toISOString(),
      activeMs,
      coins: 0,
      distance: null,
      endReason: reason,
      // the server counts its own graded answers only (AC-12.8)
      answers: [],
    };
    set({ body: next });
    enqueue(userIdOf(), { runId: run.runId, body: next });
    await get().resend();
  },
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
    // NFR-4: on the device before it is sent, so a lost connection or a closed tab cannot lose it (AC-7.7)
    enqueue(userIdOf(), { runId: run.runId, body: next });
    await get().resend();
  },
  resend: async () => {
    const { run, body } = get();
    if (!run || !body) return;
    set({ submit: 'sending' });
    const r = await send(userIdOf(), { runId: run.runId, body });
    // the HV moved on to another run meanwhile (the slow-device switch): the outbox keeps what was not sent
    if (get().run?.runId !== run.runId) return;
    if (r.kind === 'ok') set({ submit: 'ok', outcome: r.outcome });
    else set({ submit: r.kind });
  },
  clear: () =>
    set({ run: null, engine: null, submit: 'idle', outcome: null, body: null, graded: [] }),
}));

/** The outbox is per HV, so a shared device never sends one HV's result as another's. */
const userIdOf = (): string => useSessionStore.getState().user?.id ?? 'anonymous';
