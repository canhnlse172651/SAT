import { AppError } from '../../errors.js';
import { notFound } from '../tenancy/not-found.js';

interface Versioned {
  version: number;
}

/** The slice of a Mongoose model / `scoped()` repository this helper needs. */
export interface CasStore<T extends Versioned> {
  findOne(filter: Record<string, unknown>): PromiseLike<T | null>;
  findOneAndUpdate(
    filter: Record<string, unknown>,
    update: Record<string, unknown>,
    options: { returnDocument: 'after' },
  ): PromiseLike<T | null>;
}

export interface CasTransition<R> {
  /** Fields to `$set`; `null` or `{}` means "nothing to change" (no write). */
  changes: Record<string, unknown> | null;
  result: R;
}

const MAX_JITTER_MS = 5;

const pause = () =>
  new Promise<void>((resolve) => setTimeout(resolve, Math.random() * MAX_JITTER_MS));

/**
 * Compare-and-set update with retry (ADR-0009): read the document, run the pure `transition`, write
 * `changes` guarded on the version just read and bump `version`. On a lost race it re-reads and runs the
 * transition again, up to `attempts` calls. Missing / foreign document -> 404; exhausted -> 503 INTERNAL
 * with nothing written; an error thrown by `transition` propagates unchanged. Pass a scoped store.
 */
export async function casUpdate<T extends Versioned, R>(
  store: CasStore<T>,
  filter: Record<string, unknown>,
  transition: (doc: T) => CasTransition<R>,
  opts: { attempts: number },
): Promise<{ doc: T; result: R; changed: boolean }> {
  for (let attempt = 1; attempt <= opts.attempts; attempt += 1) {
    const doc = await store.findOne(filter);
    if (!doc) throw notFound();
    const { changes, result } = transition(doc);
    if (!changes || Object.keys(changes).length === 0) return { doc, result, changed: false };
    const updated = await store.findOneAndUpdate(
      { ...filter, version: doc.version },
      { $set: changes, $inc: { version: 1 } },
      { returnDocument: 'after' },
    );
    if (updated) return { doc: updated, result, changed: true };
    if (attempt < opts.attempts) await pause();
  }
  throw new AppError(
    503,
    'INTERNAL',
    'Hệ thống đang bận xử lý đồng thời, vui lòng thử lại sau giây lát.',
  );
}
