import { describe, expect, it } from 'vitest';
import {
  RANKING_MESSAGES as M,
  average,
  formulaText,
  givenName,
  itemPoints,
  rankRows,
  rankingScore,
  roundOne,
  classRankingRowSchema,
  learnRankingSchema,
  rankingListRowSchema,
  rankingTopRowSchema,
  RANKING_PAGE_SIZE,
} from './scoring.js';

describe('008 rounding (AC-1.2, AC-1.10)', () => {
  it('item points are the percentage rounded half-up to an integer', () => {
    expect(itemPoints(18, 20)).toBe(90);
    expect(itemPoints(2, 3)).toBe(67);
    expect(itemPoints(1, 8)).toBe(13);
    expect(itemPoints(0, 10)).toBe(0);
  });

  it('rounds to one decimal, 0,05 upwards, without float artefacts', () => {
    expect(roundOne(75.95)).toBe(76);
    expect(roundOne(75.94)).toBe(75.9);
    expect(roundOne(0.03)).toBe(0);
    expect(roundOne(0.3 * 71.1 + 0.7 * 78)).toBe(75.9);
  });

  it('averages counted items, 0 when none', () => {
    expect(average([])).toBe(0);
    expect(average([90, 70, 67])).toBe(75.7);
    expect(average([90, 0])).toBe(45);
  });

  it('weights 30 % exercise average and 70 % exam average from the rounded averages', () => {
    expect(rankingScore(75.7, 75)).toBe(75.2);
    expect(rankingScore(90, 0)).toBe(27);
    expect(rankingScore(71.1, 78)).toBe(75.9);
    expect(rankingScore(0.1, 0)).toBe(0);
  });

  it('shows the calculation with the HV numbers (AC-13.5)', () => {
    expect(formulaText(71.1, 78, 75.9)).toBe('30% × 71,1 + 70% × 78,0 = 75,9');
    expect(formulaText(90, 0, 27)).toBe('30% × 90,0 + 70% × 0,0 = 27,0');
  });
});

describe('008 ranks and order (REQ-6)', () => {
  const row = (
    name: string,
    score: number,
    achievedAt: string | null = null,
    email = `${name}@x.vn`,
  ) => ({
    name,
    email,
    score,
    achievedAt,
  });

  it('given name is the last word of the full name', () => {
    expect(givenName('Nguyễn Văn An')).toBe('An');
    expect(givenName('  Chi ')).toBe('Chi');
  });

  it('ties share a rank and the next rank skips (1, 2, 2, 4) (AC-6.1)', () => {
    const ranked = rankRows([row('A', 27), row('B', 24), row('C', 24), row('D', 21)]);
    expect(ranked.map((r) => [r.name, r.rank])).toEqual([
      ['A', 1],
      ['B', 2],
      ['C', 2],
      ['D', 4],
    ]);
  });

  it('orders a tie by time reached, then given name, full name, e-mail (AC-6.2)', () => {
    const ranked = rankRows([
      row('Trần Thị Bình', 24, '2026-11-01T02:00:00.000Z'),
      row('Phạm Thu Chi', 24, '2026-11-01T01:00:00.000Z'),
      row('Lê Văn An', 24, '2026-11-01T03:00:00.000Z', 'b@x.vn'),
      row('Lê Văn An', 24, '2026-11-01T03:00:00.000Z', 'a@x.vn'),
      row('Nguyễn Văn Ân', 24, '2026-11-01T03:00:00.000Z'),
    ]);
    expect(ranked.map((r) => [r.name, r.email])).toEqual([
      ['Phạm Thu Chi', 'Phạm Thu Chi@x.vn'],
      ['Trần Thị Bình', 'Trần Thị Bình@x.vn'],
      ['Lê Văn An', 'a@x.vn'],
      ['Lê Văn An', 'b@x.vn'],
      ['Nguyễn Văn Ân', 'Nguyễn Văn Ân@x.vn'],
    ]);
    expect(new Set(ranked.map((r) => r.rank))).toEqual(new Set([1]));
  });

  it('0,0 is unranked and comes after every ranked row, by name (AC-6.3)', () => {
    const ranked = rankRows([row('Phạm Thu Chi', 0), row('Trần Thị Bình', 0), row('An', 0.1 * 0)]);
    expect(ranked.every((r) => r.rank === null)).toBe(true);
    const mixed = rankRows([row('Phạm Thu Chi', 0), row('Lê Dũng', 3)]);
    expect(mixed.map((r) => [r.name, r.rank])).toEqual([
      ['Lê Dũng', 1],
      ['Phạm Thu Chi', null],
    ]);
  });
});

describe('008 messages', () => {
  it('formats the dynamic texts', () => {
    expect(M.upcoming('2026-11-03')).toBe(
      'Lớp bắt đầu ngày 03/11/2026. Bảng xếp hạng sẽ có khi lớp bắt đầu.',
    );
    expect(M.hiddenLine(2, 175)).toBe('Nội dung đã ẩn: 2 bộ bài tập · 175 điểm');
    expect(M.goneLine(1, 75)).toBe('Bài thi đã gỡ: 1 bài thi · 75 điểm');
    expect(M.noMatch('zzz')).toBe('Không có học viên nào khớp với “zzz”.');
    expect(M.position(11, 12)).toBe('Hạng 11/12');
  });
});

describe('008 V26-19 stage data on S09 (AC-7.8 … AC-7.12, NFR-7)', () => {
  const base = {
    class: { id: 'c1', name: 'Lớp A', status: 'active', startDate: '2026-10-01' },
    total: 4,
    top: [{ id: 'a', name: 'An', avatarUrl: null, rank: 1, score: 90, me: false }],
    rows: [{ id: 'a', name: 'An', avatarUrl: null, rank: 1, score: 90, me: false }],
    me: { rank: null, score: 0 },
    mine: {
      score: 0,
      avgEx: 0,
      nEx: 0,
      avgExam: 0,
      nExam: 0,
      submitted: 0,
      withDeadline: 0,
      sets: [],
      exams: [],
      hidden: null,
      gone: null,
    },
    loadedAt: '2026-11-01T00:00:00.000Z',
  };

  it('carries podium figure codes and a crowd of { figure, me, name, score } without ids (V26-24, AC-7.12)', () => {
    const r = learnRankingSchema.parse({
      ...base,
      figures: {
        podium: ['1513043014'],
        crowd: [
          { figure: null, me: true, name: 'An', score: 0 },
          { figure: '0002000000', me: false, name: 'Bình', score: 41.5 },
        ],
      },
    });
    expect(r.figures.crowd).toHaveLength(2);
    expect(Object.keys(r.figures.crowd[1] ?? {}).sort()).toEqual(['figure', 'me', 'name', 'score']);
    expect(r.figures.crowd[1]).toMatchObject({ name: 'Bình', score: 41.5 });
  });

  it('drops anything else a crowd entry might carry: no id, email, avatar or rank (NFR-7)', () => {
    const r = learnRankingSchema.parse({
      ...base,
      figures: {
        podium: [],
        crowd: [
          {
            figure: null,
            me: false,
            name: 'Bình',
            score: 3,
            id: 'x',
            email: 'b@x.vn',
            avatarUrl: '/a',
            rank: 12,
          },
        ],
      },
    });
    expect(r.figures.crowd[0]).toEqual({ figure: null, me: false, name: 'Bình', score: 3 });
  });

  it('refuses a crowd entry without a name or score', () => {
    expect(() =>
      learnRankingSchema.parse({
        ...base,
        figures: { podium: [], crowd: [{ figure: null, me: false }] },
      }),
    ).toThrow();
  });

  it('gives each top row an avatar address or null (011 AC-12.1)', () => {
    expect(rankingTopRowSchema.parse(base.top[0]).avatarUrl).toBeNull();
  });
});

describe('008 V26-116 the S09 list of every HV in N (AC-7.1, AC-7.30, NFR-7)', () => {
  const ranked = { id: 'a', name: 'Nguyễn Văn An', avatarUrl: null, rank: 1, score: 90, me: false };
  const unranked = {
    id: 'b',
    name: 'Trần Thị Bình',
    avatarUrl: '/api/files/x',
    rank: null,
    score: 0,
    me: true,
  };

  it('accepts a row without a rank (score 0) next to ranked rows', () => {
    expect(rankingListRowSchema.parse(unranked)).toEqual(unranked);
    expect(rankingListRowSchema.parse(ranked)).toEqual(ranked);
  });

  it('carries nothing but id, name, avatar, rank, score and the viewer mark (no email, averages or items)', () => {
    const r = rankingListRowSchema.parse({ ...ranked, email: 'a@x.vn', avgEx: 80, sets: [] });
    expect(Object.keys(r).sort()).toEqual(['avatarUrl', 'id', 'me', 'name', 'rank', 'score']);
  });

  it('is a required part of the S09 answer', () => {
    const answer = {
      class: { id: 'c1', name: 'Lớp A', status: 'active', startDate: '2026-10-01' },
      total: 2,
      top: [ranked],
      me: { rank: null, score: 0 },
      mine: {
        score: 0,
        avgEx: 0,
        nEx: 0,
        avgExam: 0,
        nExam: 0,
        submitted: 0,
        withDeadline: 0,
        sets: [],
        exams: [],
        hidden: null,
        gone: null,
      },
      figures: { podium: [], crowd: [] },
      loadedAt: '2026-11-01T00:00:00.000Z',
    };
    expect(() => learnRankingSchema.parse(answer)).toThrow();
    expect(learnRankingSchema.parse({ ...answer, rows: [ranked, unranked] }).rows).toHaveLength(2);
  });

  it('pages the list 10 rows at a time', () => {
    expect(RANKING_PAGE_SIZE).toBe(10);
  });
});

describe('011 AC-12.2 avatar on the T04 ranking tab', () => {
  it('a ranking row names the student with an avatar address or null', () => {
    const row = {
      student: { id: 's', name: 'An', email: 'a@x.vn', locked: false, avatarUrl: null },
      rank: 1,
      score: 50,
      avgEx: 50,
      nEx: 1,
      avgExam: 50,
      nExam: 1,
      achievedAt: null,
    };
    expect(classRankingRowSchema.parse(row).student.avatarUrl).toBeNull();
  });
});
