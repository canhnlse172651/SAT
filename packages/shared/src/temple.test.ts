import { describe, expect, it } from 'vitest';
import {
  COURT_BAMBOO,
  COURT_LANTERNS,
  CUSHIONS,
  TEMPLE_BLOCKERS,
  TEMPLE_COURT,
  TEMPLE_HALL,
  TEMPLE_PLAN,
  TEMPLE_POINTS,
  TEMPLE_RULES,
  type WalletState,
  applyOffering,
  coinTransactionSchema,
  cushionApproach,
  nearestRoomPoint,
  prayerLength,
  roomPath,
  roomWalkable,
  templeAdminQuerySchema,
  templeAreaAt,
  templeGrid,
  templeOfferingRequestSchema,
  templePrayerRequestSchema,
} from './index.js';

const empty = (balance: number): WalletState => ({
  balance,
  days: [],
  best: null,
  lastLevel: null,
  owned: [],
  startTimes: [],
  openRuns: [],
  recent: [],
  pending: [],
});

describe('024 temple plan (spec §7 "Sân chùa", "Chánh điện")', () => {
  const grid = templeGrid();

  it('[024:AC-5.1] exactly 24 cushions in 4 rows × 6 facing the Buddha, inside the hall', () => {
    expect(CUSHIONS).toHaveLength(24);
    expect(new Set(CUSHIONS.map((c) => c.z.toFixed(2))).size).toBe(4);
    expect(new Set(CUSHIONS.map((c) => c.x.toFixed(2))).size).toBe(6);
    for (const c of CUSHIONS) {
      expect(templeAreaAt(c)).toBe('hall');
      expect(c.heading).toBeCloseTo(Math.PI);
      expect(c.z).toBeGreaterThan(TEMPLE_POINTS.buddha.z);
    }
    expect(CUSHIONS.map((c) => c.id)).toEqual([...Array(24).keys()]);
  });

  it('[024:AC-4.1] [024:AC-4.3] the gate start, the hall door outside and inside are walkable, in their areas', () => {
    expect(templeAreaAt(TEMPLE_POINTS.gate)).toBe('court');
    expect(templeAreaAt(TEMPLE_POINTS.hallOut)).toBe('court');
    expect(templeAreaAt(TEMPLE_POINTS.hallIn)).toBe('hall');
    for (const p of [TEMPLE_POINTS.gate, TEMPLE_POINTS.hallOut, TEMPLE_POINTS.hallIn])
      expect(roomWalkable(grid, p.x, p.z)).toBe(true);
    // the start faces the hall (−z), the hall entrance faces the Buddha
    expect(TEMPLE_POINTS.gate.heading).toBeCloseTo(Math.PI);
    expect(TEMPLE_POINTS.hallIn.heading).toBeCloseTo(Math.PI);
    // the gate start is at the gate end of the court, the hall door at the other end
    expect(TEMPLE_POINTS.gate.z).toBeGreaterThan(TEMPLE_POINTS.hallOut.z);
  });

  it('[024:AC-4.2] the court is walkable around its obstacles: gate → hall door has a path that never crosses a blocker', () => {
    const p = roomPath(grid, TEMPLE_POINTS.gate, TEMPLE_POINTS.hallOut);
    expect(p.points.at(-1)).toEqual({ x: TEMPLE_POINTS.hallOut.x, z: TEMPLE_POINTS.hallOut.z });
    for (let i = 1; i < p.points.length; i++) {
      const a = p.points[i - 1];
      const b = p.points[i];
      if (!a || !b) continue;
      for (let t = 0; t <= 1; t += 0.05)
        expect(roomWalkable(grid, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)).toBe(true);
    }
    // a tap on the censer lands on the nearest walkable point
    const c = nearestRoomPoint(grid, TEMPLE_POINTS.censer);
    expect(roomWalkable(grid, c.x, c.z)).toBe(true);
    expect(Math.hypot(c.x - TEMPLE_POINTS.censer.x, c.z - TEMPLE_POINTS.censer.z)).toBeLessThan(2);
  });

  it('[024:AC-5.2] the Buddha, the altar, the merit box and the columns are not walkable; a tap lands in front of them', () => {
    for (const p of [TEMPLE_POINTS.buddha, TEMPLE_POINTS.altar, TEMPLE_POINTS.meritBox])
      expect(roomWalkable(grid, p.x, p.z)).toBe(false);
    const front = nearestRoomPoint(grid, TEMPLE_POINTS.buddha);
    expect(front.z).toBeGreaterThan(TEMPLE_POINTS.altar.z);
    expect(TEMPLE_BLOCKERS.length).toBeGreaterThanOrEqual(8);
  });

  it('[024:AC-6.1] every cushion can be reached from the hall door and has a walkable approach point behind it', () => {
    for (const c of CUSHIONS) {
      expect(roomWalkable(grid, c.x, c.z), `cushion ${c.id}`).toBe(false);
      const a = cushionApproach(c.id);
      expect(roomWalkable(grid, a.x, a.z), `approach ${c.id}`).toBe(true);
      const p = roomPath(grid, TEMPLE_POINTS.hallIn, a);
      expect(p.points.at(-1)).toEqual(a);
    }
  });

  it('[024:AC-4.1] V26-67: a bamboo grove on each side of the court, ≥ 4 stone lanterns, no bell / drum towers', () => {
    expect(COURT_BAMBOO.filter((g) => g.x < 0).length).toBeGreaterThanOrEqual(1);
    expect(COURT_BAMBOO.filter((g) => g.x > 0).length).toBeGreaterThanOrEqual(1);
    for (const g of COURT_BAMBOO) {
      expect(templeAreaAt(g)).toBe('court');
      expect(roomWalkable(grid, g.x, g.z), `grove ${g.x},${g.z}`).toBe(false);
      expect(g.x - g.r).toBeGreaterThanOrEqual(TEMPLE_COURT.x0);
      expect(g.x + g.r).toBeLessThanOrEqual(TEMPLE_COURT.x1);
    }
    expect(COURT_LANTERNS.length).toBeGreaterThanOrEqual(4);
    for (const l of COURT_LANTERNS) expect(roomWalkable(grid, l.x, l.z)).toBe(false);
    expect('bellTower' in TEMPLE_POINTS || 'drumTower' in TEMPLE_POINTS).toBe(false);
  });

  it('[024:AC-4.6] two areas of one plan, separate boxes', () => {
    expect(TEMPLE_PLAN.areas).toHaveLength(2);
    expect(TEMPLE_COURT.x1).toBeLessThan(TEMPLE_HALL.x0);
  });
});

describe('024 prayers (REQ-7, REQ-8)', () => {
  const id = '6f1c3c1e-6a0a-4b5c-9a39-1d0f7e7a2b11';

  it('[024:AC-8.1] trims the ends, keeps line breaks, Hanzi and emoji; 1 – 500 visible characters', () => {
    const ok = templePrayerRequestSchema.parse({
      requestId: id,
      text: '  南无阿弥陀佛 🙏\nCầu cho mẹ khỏe  ',
    });
    expect(ok.text).toBe('南无阿弥陀佛 🙏\nCầu cho mẹ khỏe');
    expect(prayerLength('南无 🙏')).toBe(4);
    expect(
      templePrayerRequestSchema.safeParse({ requestId: id, text: 'a'.repeat(500) }).success,
    ).toBe(true);
    expect(
      templePrayerRequestSchema.safeParse({ requestId: id, text: 'a'.repeat(501) }).success,
    ).toBe(false);
    // emoji count one each (the counter and the server agree)
    expect(
      templePrayerRequestSchema.safeParse({ requestId: id, text: '🙏'.repeat(500) }).success,
    ).toBe(true);
  });

  it('[024:AC-7.3] [024:NFR-6] an empty or whitespace-only prayer is refused', () => {
    for (const text of ['', '   ', '\n\n \t'])
      expect(templePrayerRequestSchema.safeParse({ requestId: id, text }).success).toBe(false);
    expect(templePrayerRequestSchema.safeParse({ requestId: 'x', text: 'ok' }).success).toBe(false);
  });

  it('[024:AC-8.2] at most 10 prayers a day', () => {
    expect(TEMPLE_RULES.prayersPerDay).toBe(10);
    expect(TEMPLE_RULES.prayerMax).toBe(500);
  });

  it('[024:AC-13.2] [024:AC-13.4] admin query: page, search, HV and day range', () => {
    const q = templeAdminQuerySchema.parse({
      page: '2',
      q: ' lan ',
      student: '64b7f0c2a1b2c3d4e5f60718',
      from: '2026-12-05',
      to: '2026-12-01',
    });
    expect(q).toMatchObject({ page: 2, q: 'lan', from: '2026-12-05', to: '2026-12-01' });
    expect(templeAdminQuerySchema.parse({})).toMatchObject({ page: 1 });
    expect(templeAdminQuerySchema.safeParse({ from: '05/12/2026' }).success).toBe(false);
  });
});

describe('024 offerings on the 017 wallet (REQ-9, REQ-10)', () => {
  const at = Date.parse('2026-12-01T02:00:00Z');

  it('[024:AC-9.2] [024:AC-9.3] [024:NFR-6] whole numbers from 10 to 100.000 only', () => {
    const r = '6f1c3c1e-6a0a-4b5c-9a39-1d0f7e7a2b11';
    for (const amount of [10, 100, 100_000])
      expect(templeOfferingRequestSchema.safeParse({ requestId: r, amount }).success).toBe(true);
    for (const amount of [9, 0, -50, 10.5, 100_001, '100'])
      expect(
        templeOfferingRequestSchema.safeParse({ requestId: r, amount }).success,
        String(amount),
      ).toBe(false);
    expect(TEMPLE_RULES.quick).toEqual([10, 50, 100, 500]);
  });

  it('[024:AC-9.5] [024:AC-10.4] debits once with a ledger row "offering" and adds to the private total', () => {
    const out = applyOffering(empty(1250), {
      id: 'offering:u:r1',
      requestId: 'r1',
      amount: 100,
      at,
    });
    expect(out).toMatchObject({ ok: true, replayed: false });
    if (!out.ok) return;
    expect(out.state.balance).toBe(1150);
    expect(out.state.offered).toBe(100);
    expect(out.state.pending).toEqual([
      {
        id: 'offering:u:r1',
        at,
        kind: 'offering',
        amount: -100,
        balanceAfter: 1150,
        runId: null,
        itemId: null,
      },
    ]);
    expect(out.state.days).toEqual([]); // AC-10.6: not part of the runner's daily xu
    expect(coinTransactionSchema.shape.kind.safeParse('offering').success).toBe(true);
  });

  it('[024:AC-10.2] a resent confirmation is a replay (no second debit)', () => {
    const first = applyOffering(empty(100), {
      id: 'offering:u:r1',
      requestId: 'r1',
      amount: 100,
      at,
    });
    if (!first.ok) throw new Error('first');
    const again = applyOffering(
      { ...first.state, pending: [] },
      { id: 'offering:u:r1', requestId: 'r1', amount: 100, at },
    );
    expect(again).toMatchObject({ ok: true, replayed: true });
    if (again.ok) expect(again.state.balance).toBe(0);
  });

  it('[024:AC-10.1] never below 0: an offering above the balance is refused', () => {
    expect(applyOffering(empty(80), { id: 'o', requestId: 'r', amount: 100, at })).toEqual({
      ok: false,
      reason: 'INSUFFICIENT_COINS',
      balance: 80,
    });
    const exact = applyOffering(empty(100), { id: 'o', requestId: 'r', amount: 100, at });
    expect(exact.ok && exact.state.balance).toBe(0);
  });

  it('[024:AC-10.2] keeps only the latest request ids', () => {
    let s = empty(10_000);
    for (let i = 0; i < 30; i++) {
      const out = applyOffering(s, { id: `o${i}`, requestId: `r${i}`, amount: 10, at });
      if (!out.ok) throw new Error('refused');
      s = out.state;
    }
    expect(s.offerings?.length).toBeLessThanOrEqual(TEMPLE_RULES.offeringsKept);
    expect(s.offerings?.at(-1)).toBe('r29');
    expect(s.offered).toBe(300);
  });
});
