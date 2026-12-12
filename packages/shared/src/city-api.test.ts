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
      'cityPlayerProfileSchema',
      'cityProfileClasses',
      'CITY_PROFILE_TEXT',
    ] as const) {
      expect(api[name]).toBeDefined();
      expect(index[name]).toBe(api[name]);
    }
  });
});

// V26-106 (020 REQ-16): the "Hồ sơ" card of another HV met in the city — GET /api/city/players/:userId/profile.
describe('city player profile (AC-16.3, AC-16.4)', () => {
  const card = {
    id: 'a'.repeat(24),
    name: 'Lê Bích',
    avatarUrl: '/api/profile-photos/f1?v=1765000000000',
    coverUrl: null,
    classLine: 'HSK1-K12 · HSK2-K01',
  };

  it('carries the Họ tên, the two photo addresses (or null = the default photo) and the class line', () => {
    expect(api.cityPlayerProfileSchema.parse(card)).toEqual(card);
    expect(
      api.cityPlayerProfileSchema.safeParse({ ...card, avatarUrl: null, coverUrl: null }).success,
    ).toBe(true);
  });

  it('refuses anything private: e-mail, phone, scores, progress, xu, missions (AC-16.4)', () => {
    for (const extra of [
      { email: 'b@sat.dev' },
      { phone: '0900000000' },
      { score: 80 },
      { progress: { done: 1, total: 2 } },
      { xu: 300 },
      { missions: [] },
      { figure: 'abc' },
    ])
      expect(api.cityPlayerProfileSchema.safeParse({ ...card, ...extra }).success).toBe(false);
  });

  it('a malformed card is refused (missing name, photo address not text)', () => {
    const { name, ...noName } = card;
    void name;
    expect(api.cityPlayerProfileSchema.safeParse(noName).success).toBe(false);
    expect(api.cityPlayerProfileSchema.safeParse({ ...card, avatarUrl: 1 }).success).toBe(false);
  });

  it('shows the class line after "Đang học:", or 011\'s "Chưa có lớp đang học" alone', () => {
    expect(api.cityProfileClasses('HSK1-K12 · HSK2-K01')).toBe('Đang học: HSK1-K12 · HSK2-K01');
    expect(api.cityProfileClasses('L1 · L2 · L3 +2 lớp')).toBe('Đang học: L1 · L2 · L3 +2 lớp');
    expect(api.cityProfileClasses('Chưa có lớp đang học')).toBe('Chưa có lớp đang học');
  });

  it('wording of the card', () => {
    expect(api.CITY_PROFILE_TEXT.title).toBe('Hồ sơ');
    expect(api.CITY_PROFILE_TEXT.open).toBe('Hồ sơ');
    expect(api.CITY_PROFILE_TEXT.avatar('Lê Bích')).toBe('Ảnh đại diện của Lê Bích');
    expect(api.CITY_PROFILE_TEXT.cover('Lê Bích')).toBe('Ảnh bìa của Lê Bích');
    expect(api.CITY_PROFILE_TEXT.failed).toBe('Không tải được hồ sơ.');
  });
});
