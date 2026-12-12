// Disk hygiene for mongodb-memory-server (plain Node ESM, shared by tests/e2e/server.mjs and apps/api/src/test).
// Each instance gets its own dbPath under <tmp>/sat-mongo/<pid>-<random>, so leftovers are recognisable:
// folders whose owner pid is dead are swept at the next start (taskkill /F skips every shutdown handler).
import { randomBytes } from 'node:crypto';
import { mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

export const SAT_MONGO_DIRNAME = 'sat-mongo';
const LEGACY_MAX_AGE_MS = 6 * 60 * 60 * 1000;

export function pidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM'; // exists, owned by someone else
  }
}

function tryRemove(dir, log) {
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 2, retryDelay: 50 });
    return true;
  } catch (err) {
    log(`[mongo-dir] skip ${dir}: ${err?.code ?? err}`);
    return false;
  }
}

/**
 * Removes dead-owner folders under `root` and stale unlocked legacy `mongo-mem-*` folders under `tmp`.
 * Returns the removed folder paths.
 */
export function sweepMongoDirs({
  root = path.join(tmpdir(), SAT_MONGO_DIRNAME),
  tmp = tmpdir(),
  now = Date.now(),
  legacyMaxAgeMs = LEGACY_MAX_AGE_MS,
  isAlive = pidAlive,
  log = () => {},
} = {}) {
  const removed = [];
  let owned = [];
  try {
    owned = readdirSync(root);
  } catch {
    /* no root yet */
  }
  for (const name of owned) {
    const pid = Number.parseInt(name, 10);
    if (!Number.isInteger(pid) || !/^\d+-/.test(name) || isAlive(pid)) continue;
    const dir = path.join(root, name);
    if (tryRemove(dir, log)) removed.push(dir);
  }
  let legacy = [];
  try {
    legacy = readdirSync(tmp).filter((n) => n.startsWith('mongo-mem-'));
  } catch {
    /* tmp unreadable */
  }
  for (const name of legacy) {
    const dir = path.join(tmp, name);
    try {
      if (now - statSync(dir).mtimeMs < legacyMaxAgeMs) continue;
      // A folder holding files open by a running mongod cannot be renamed on Windows: skip it.
      const claimed = `${dir}.sweep`;
      renameSync(dir, claimed);
      if (tryRemove(claimed, log)) removed.push(dir);
    } catch (err) {
      log(`[mongo-dir] skip ${dir}: ${err?.code ?? err}`);
    }
  }
  return removed;
}

let swept = false;

/** Starts a MongoMemoryServer whose data lives in its own recognisable folder. */
export async function startMongo({ root = path.join(tmpdir(), SAT_MONGO_DIRNAME) } = {}) {
  if (!swept) {
    swept = true;
    sweepMongoDirs({ root, log: (m) => process.stderr.write(`${m}\n`) });
  }
  const dbPath = path.join(root, `${process.pid}-${randomBytes(4).toString('hex')}`);
  mkdirSync(dbPath, { recursive: true });
  const mongo = await MongoMemoryServer.create({ instance: { dbPath } });
  return { mongo, dbPath };
}

/** Stops mongod, then deletes its folder, retrying while Windows still holds the files. */
export async function stopMongo(mongo, dbPath, { attempts = 8, waitMs = 250 } = {}) {
  try {
    await mongo?.stop({ doCleanup: true, force: true });
  } catch (err) {
    process.stderr.write(`[mongo-dir] stop failed: ${err?.message ?? err}\n`);
  }
  if (!dbPath) return true;
  for (let i = 0; i < attempts; i += 1) {
    try {
      rmSync(dbPath, { recursive: true, force: true });
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  return false; // the next start's sweep removes it once this pid is gone
}
