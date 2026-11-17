import { GAME_RULES, type RunOutcome, type RunResultRequest, runOutcomeSchema } from '@sat/shared';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useMissionsStore } from '../missions/missions-store';

/** One finished run waiting for the server (AC-7.7). */
export interface OutboxEntry {
  runId: string;
  body: RunResultRequest;
}

/** What one send of an entry came to (017 plan §4.2 "Outbox", analysis F03). */
export type SendResult =
  | { kind: 'ok'; outcome: RunOutcome }
  /** Refused for good (a 4xx other than 401 / 403 / 408 / 429, incl. 422 `tooLate`): dropped, AC-7.6 message. */
  | { kind: 'refused' }
  /** No answer, 5xx, 408 or 429 — kept and retried; 401 / 403 — kept until that HV is signed in again. */
  | { kind: 'pending' };

const RETRY_MS = 15_000;
const keyOf = (userId: string) => `sat.game.outbox.${userId}`;

function read(userId: string): OutboxEntry[] {
  try {
    const raw = localStorage.getItem(keyOf(userId));
    const all = raw ? (JSON.parse(raw) as OutboxEntry[]) : [];
    // AC-7.7: a result is kept on the device for 24 h after its run ended
    const fresh = all.filter(
      (e) => Date.now() - Date.parse(e.body.endedAt) <= GAME_RULES.offlineRetentionMs,
    );
    if (fresh.length !== all.length) write(userId, fresh);
    return fresh;
  } catch {
    return [];
  }
}

function write(userId: string, entries: readonly OutboxEntry[]): void {
  try {
    if (entries.length) localStorage.setItem(keyOf(userId), JSON.stringify(entries));
    else localStorage.removeItem(keyOf(userId));
  } catch {
    // storage unavailable (private mode): the result still goes out from memory
  }
}

const drop = (userId: string, runId: string) =>
  write(
    userId,
    read(userId).filter((e) => e.runId !== runId),
  );

/** Writes the result to the device **before** it is sent (NFR-4); the same submissionId on every retry. */
export function enqueue(userId: string, entry: OutboxEntry): void {
  const rest = read(userId).filter((e) => e.runId !== entry.runId);
  write(userId, [...rest, entry]);
}

/** Sends one entry and applies the status rules. */
export async function send(userId: string, entry: OutboxEntry): Promise<SendResult> {
  try {
    const outcome = runOutcomeSchema.parse(
      await apiRequest<unknown>(`/game/runs/${entry.runId}/result`, {
        method: 'POST',
        body: JSON.stringify(entry.body),
        // an expired session must not throw the HV out of S23; the entry waits for the next sign-in
        handleUnauthorized: false,
      }),
    );
    drop(userId, entry.runId);
    // 023 AC-12.1: the run may have completed a daily mission
    void useMissionsStore.getState().check();
    return { kind: 'ok', outcome };
  } catch (err) {
    if (!(err instanceof ApiError)) return { kind: 'pending' };
    const s = err.status;
    if (s >= 500 || s === 408 || s === 429 || s === 401 || s === 403) return { kind: 'pending' };
    drop(userId, entry.runId);
    return { kind: 'refused' };
  }
}

/** Resends every waiting entry of `userId`. */
export async function flush(userId: string): Promise<void> {
  for (const entry of read(userId)) await send(userId, entry);
}

/** The HV app keeps the outbox going: at start, on `online`, and every 15 s while entries wait (AC-7.7). */
export function startOutbox(userId: string): () => void {
  let busy = false;
  const run = () => {
    if (busy || read(userId).length === 0) return;
    busy = true;
    void flush(userId).finally(() => {
      busy = false;
    });
  };
  run();
  window.addEventListener('online', run);
  const timer = window.setInterval(run, RETRY_MS);
  return () => {
    window.removeEventListener('online', run);
    window.clearInterval(timer);
  };
}
