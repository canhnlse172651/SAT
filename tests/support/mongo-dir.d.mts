import type { MongoMemoryServer } from 'mongodb-memory-server';

export const SAT_MONGO_DIRNAME: string;
export function pidAlive(pid: number): boolean;
export function sweepMongoDirs(options?: {
  root?: string;
  tmp?: string;
  now?: number;
  legacyMaxAgeMs?: number;
  isAlive?: (pid: number) => boolean;
  log?: (message: string) => void;
}): string[];
export function startMongo(options?: {
  root?: string;
}): Promise<{ mongo: MongoMemoryServer; dbPath: string }>;
export function stopMongo(
  mongo: MongoMemoryServer | undefined,
  dbPath: string | undefined,
  options?: { attempts?: number; waitMs?: number },
): Promise<boolean>;
