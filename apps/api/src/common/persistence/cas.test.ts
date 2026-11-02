import mongoose, { type Connection, type Model, Schema, Types } from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppError } from '../../errors.js';
import { withMongo } from '../../test/index.js';
import { scoped } from '../tenancy/scoped.js';
import { baseSchemaOptions, versionField, workspaceIdField } from './base-schema.js';
import { casUpdate } from './cas.js';

/**
 * Expected API (T007):
 *   casUpdate(store, filter, transition, { attempts }) -> Promise<{ doc, result, changed }>
 *   transition(doc) -> { changes: Record<string, unknown> | null, result }
 *     (pure; null or {} = no change, nothing is written)
 *   missing / foreign-workspace document -> AppError 404 NOT_FOUND
 *   `attempts` exhausted -> AppError 503 INTERNAL, nothing written
 *   a throwing transition propagates its error unchanged
 *   `store` is a scoped() repository (findOne + findOneAndUpdate/updateOne guarded on version).
 */
interface Counter {
  n: number;
  version: number;
}

const mongo = withMongo();
let conn: Connection;
let Counters: Model<Counter>;
const ws = new Types.ObjectId();
const otherWs = new Types.ObjectId();

beforeAll(async () => {
  conn = await mongoose.createConnection(mongo.uri('cas')).asPromise();
  const schema = new Schema(
    { workspaceId: workspaceIdField, n: { type: Number, default: 0 }, version: versionField },
    baseSchemaOptions,
  );
  Counters = conn.model<Counter>('Counter', schema);
  await Counters.init();
});
afterAll(async () => {
  await conn.close();
});
beforeEach(async () => {
  await Counters.deleteMany({});
});

async function seed(workspaceId = ws, n = 0) {
  const doc = await Counters.create({ workspaceId, n } as never);
  return (doc as unknown as { _id: Types.ObjectId })._id;
}
const inc = (d: Counter) => ({ changes: { n: d.n + 1 }, result: d.n + 1 });

/** A scoped store whose findOne lets a rival commit right after our read (deterministic lost race). */
function racing(times: number, bump: Record<string, unknown>, _id: Types.ObjectId) {
  const base = scoped(Counters, ws);
  let left = times;
  return {
    ...base,
    findOne: (filter: Record<string, unknown>) =>
      base.findOne(filter).then(async (doc) => {
        if (left > 0) {
          left -= 1;
          await Counters.updateOne({ _id }, bump).exec();
        }
        return doc;
      }),
  };
}

describe('casUpdate', () => {
  it('[017:AC-7.1] applies the transition, bumps version and returns the new document and result', async () => {
    const _id = await seed(ws, 5);
    const out = await casUpdate(scoped(Counters, ws), { _id }, inc, { attempts: 8 });
    expect(out.changed).toBe(true);
    expect(out.result).toBe(6);
    expect(out.doc.n).toBe(6);
    expect(out.doc.version).toBe(2);
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(6);
    expect(stored?.version).toBe(2);
  });

  it('[017:AC-10.2] a no-change transition writes nothing and keeps the version', async () => {
    const _id = await seed(ws, 3);
    for (const none of [null, {}]) {
      const out = await casUpdate(
        scoped(Counters, ws),
        { _id },
        () => ({ changes: none, result: 'noop' }),
        { attempts: 8 },
      );
      expect(out.changed).toBe(false);
      expect(out.result).toBe('noop');
      expect(out.doc.version).toBe(1);
    }
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(3);
    expect(stored?.version).toBe(1);
  });

  it('[017:AC-10.2] a concurrent writer causes a retry on fresh state and the final state reflects both writes', async () => {
    const _id = await seed(ws, 0);
    const seen: number[] = [];
    const out = await casUpdate(
      racing(1, { $inc: { n: 10, version: 1 } }, _id) as never,
      { _id },
      (d: Counter) => {
        seen.push(d.n);
        return inc(d);
      },
      { attempts: 8 },
    );
    expect(seen).toEqual([0, 10]);
    expect(out.doc.n).toBe(11);
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(11);
    expect(stored?.version).toBe(3);
  });

  it('[017:NFR-4] 50 parallel increments on one document all land exactly once', async () => {
    const _id = await seed(ws, 0);
    const store = scoped(Counters, ws);
    const results = await Promise.all(
      Array.from({ length: 50 }, () => casUpdate(store, { _id }, inc, { attempts: 200 })),
    );
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(50);
    expect(stored?.version).toBe(51);
    expect(results.every((r) => r.changed)).toBe(true);
  });

  it('[017:AC-10.8] under heavy contention every caller lands once or fails with 503, never double-applies', async () => {
    const _id = await seed(ws, 0);
    const store = scoped(Counters, ws);
    const settled = await Promise.allSettled(
      Array.from({ length: 50 }, () => casUpdate(store, { _id }, inc, { attempts: 2 })),
    );
    const ok = settled.filter((s) => s.status === 'fulfilled').length;
    for (const s of settled) {
      if (s.status === 'rejected') {
        expect(s.reason).toBeInstanceOf(AppError);
        expect((s.reason as AppError).status).toBe(503);
      }
    }
    expect(ok).toBeGreaterThanOrEqual(1);
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(ok);
    expect(stored?.version).toBe(ok + 1);
  });

  it('[017:AC-10.2] gives up after exactly `attempts` tries with 503 INTERNAL and writes nothing of its own', async () => {
    const _id = await seed(ws, 0);
    let calls = 0;
    const err = await casUpdate(
      racing(99, { $inc: { version: 1 } }, _id) as never,
      { _id },
      (d: Counter) => {
        calls += 1;
        return inc(d);
      },
      { attempts: 3 },
    ).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).status).toBe(503);
    expect((err as AppError).code).toBe('INTERNAL');
    expect(calls).toBe(3);
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(0);
  });

  it('[017:AC-7.1] a missing document answers 404 NOT_FOUND', async () => {
    const err = await casUpdate(scoped(Counters, ws), { _id: new Types.ObjectId() }, inc, {
      attempts: 8,
    }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).status).toBe(404);
    expect((err as AppError).code).toBe('NOT_FOUND');
  });

  it('[017:AC-7.1] a scoped store cannot read or change another workspace document (404, untouched)', async () => {
    const _id = await seed(otherWs, 7);
    const err = await casUpdate(scoped(Counters, ws), { _id }, inc, { attempts: 8 }).catch(
      (e: unknown) => e,
    );
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).status).toBe(404);
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(7);
    expect(stored?.version).toBe(1);
  });

  it('[017:AC-7.1] a transition that throws propagates its error and writes nothing', async () => {
    const _id = await seed(ws, 1);
    const boom = new AppError(429, 'RATE_LIMITED', 'refused');
    const err = await casUpdate(
      scoped(Counters, ws),
      { _id },
      () => {
        throw boom;
      },
      { attempts: 8 },
    ).catch((e: unknown) => e);
    expect(err).toBe(boom);
    const stored = await Counters.findById(_id).lean();
    expect(stored?.n).toBe(1);
    expect(stored?.version).toBe(1);
  });
});
