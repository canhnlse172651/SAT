import type { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll } from 'vitest';
import { startMongo, stopMongo } from '../../../../tests/support/mongo-dir.mjs';

/**
 * Call at `describe`/file level: starts an in-memory MongoDB before the tests and stops it after.
 * `uri(db)` is valid inside tests and hooks. Its data folder is removed on stop (see tests/support/mongo-dir.mjs).
 */
export function withMongo(): { uri(dbName?: string): string } {
  let mongo: MongoMemoryServer | undefined;
  let dbPath: string | undefined;
  beforeAll(async () => {
    ({ mongo, dbPath } = await startMongo());
  });
  afterAll(async () => {
    await stopMongo(mongo, dbPath);
  });
  return {
    uri(dbName = 'sat-test') {
      if (!mongo) throw new Error('withMongo(): uri() called before beforeAll ran');
      return mongo.getUri(dbName);
    },
  };
}
