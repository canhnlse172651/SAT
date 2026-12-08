import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as api from './city-api.js';
import * as index from './index.js';

// V26-99 round 2: the town's plan and walk grid (`city.ts`) load without zod — the S26 worker, missions and temple
// screens import them; the request schemas live in `city-api.ts`, still exported by the barrel.
describe('city geometry / city API split', () => {
  it('keeps city.ts, missions.ts and temple.ts free of zod-built schemas from city', () => {
    const src = readFileSync(new URL('./city.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/from 'zod'/);
    for (const f of ['./missions.ts', './temple.ts'])
      expect(readFileSync(new URL(f, import.meta.url), 'utf8')).not.toMatch(
        /from '\.\/city-api\.js'/,
      );
  });

  it('exports the city request schemas from city-api and the barrel', () => {
    for (const name of [
      'cityTextSchema',
      'cityPlayerId',
      'cityStreamQuerySchema',
      'cityCidBodySchema',
      'cityMoveBodySchema',
      'cityTextBodySchema',
      'cityInviteBodySchema',
      'cityBlockBodySchema',
    ] as const) {
      expect(api[name]).toBeDefined();
      expect(index[name]).toBe(api[name]);
    }
  });
});
