import { existsSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pidAlive, sweepMongoDirs } from './mongo-dir.mjs';

let tmp: string;
let root: string;
const HOUR = 3_600_000;

function folder(dir: string, ageMs = 0): string {
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'f.wt'), 'x');
  const t = new Date(Date.now() - ageMs);
  utimesSync(dir, t, t);
  return dir;
}

beforeEach(() => {
  tmp = mkdtempSync(path.join(tmpdir(), 'sweep-test-'));
  root = path.join(tmp, 'sat-mongo');
});
afterEach(() => rmSync(tmp, { recursive: true, force: true }));

describe('pidAlive', () => {
  it('knows the current process is alive and a huge pid is not', () => {
    expect(pidAlive(process.pid)).toBe(true);
    expect(pidAlive(2_000_000_000)).toBe(false);
  });
});

describe('sweepMongoDirs', () => {
  it('removes folders of dead pids and keeps those of live pids', () => {
    const dead = folder(path.join(root, '111-aaaa'));
    const live = folder(path.join(root, '222-bbbb'));
    const removed = sweepMongoDirs({ root, tmp, isAlive: (pid) => pid === 222 });
    expect(removed).toEqual([dead]);
    expect(existsSync(dead)).toBe(false);
    expect(existsSync(live)).toBe(true);
  });

  it('ignores entries that do not look like <pid>-<id>', () => {
    const odd = folder(path.join(root, 'notes'));
    sweepMongoDirs({ root, tmp, isAlive: () => false });
    expect(existsSync(odd)).toBe(true);
  });

  it('removes legacy mongo-mem-* folders older than the limit only', () => {
    const old = folder(path.join(tmp, 'mongo-mem-old'), 7 * HOUR);
    const fresh = folder(path.join(tmp, 'mongo-mem-new'), 1 * HOUR);
    const other = folder(path.join(tmp, 'unrelated'), 30 * HOUR);
    const removed = sweepMongoDirs({ root, tmp });
    expect(removed).toEqual([old]);
    expect(existsSync(old)).toBe(false);
    expect(existsSync(fresh)).toBe(true);
    expect(existsSync(other)).toBe(true);
  });

  it('skips a legacy folder that cannot be claimed (locked) and logs it', () => {
    const old = folder(path.join(tmp, 'mongo-mem-locked'), 7 * HOUR);
    // A pre-existing non-empty target makes the claim rename fail, like a locked folder on Windows.
    folder(`${old}.sweep`);
    const logs: string[] = [];
    const removed = sweepMongoDirs({ root, tmp, log: (m) => logs.push(m) });
    expect(removed).toEqual([]);
    expect(existsSync(old)).toBe(true);
    expect(logs.join('\n')).toContain('mongo-mem-locked');
  });
});
