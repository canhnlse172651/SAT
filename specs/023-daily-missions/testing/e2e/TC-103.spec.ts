import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, today } from './helpers';

test.afterEach(closeOpened);

const TOPICS = ['khach-san', 'sieu-thi-cho', 'tra-sua-ca-phe', 'di-lai', 'benh-vien', 'ngan-hang-buu-dien', 'ga-tau-san-bay', 'san-bay'];

test('[023:AC-2.3] [023:AC-2.6] TC-103 120 picks: never #11 / restaurant-1 / restaurant-2; every Vừa street mission is a topic', async ({ browser }) => {
  test.setTimeout(600_000);
  const pages = [];
  for (let i = 0; i < 30; i++) {
    const hv = await newHv(browser);
    await api(hv.page, 'POST', '/api/dev/game/wallet', { balance: 100, earnedToday: 0 });
    pages.push(hv.page);
  }
  const sets: string[][] = [];
  try {
    for (let day = 0; day < 4; day++) {
      if (day > 0) {
        // past the next 00:00 VN
        const now = new Date((await today(pages[0]!)).now);
        const vn = new Date(now.getTime() + 7 * 3600_000);
        const nextMidnight = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1) - 7 * 3600_000;
        await api(pages[0]!, 'POST', '/api/dev/clock', { advanceMs: nextMidnight - now.getTime() + 60_000 });
      }
      for (const p of pages) sets.push((await today(p)).missions.map((m: { id: string }) => m.id));
    }
  } finally {
    await call(pages[0]!, 'DELETE', '/api/dev/clock');
  }
  expect(sets).toHaveLength(120);
  const medium = new Map<string, number>();
  for (const s of sets) {
    expect(s.filter((id) => /^street-2/.test(id) || id === 'restaurant-1' || id === 'restaurant-2'), s.join(',')).toEqual([]);
    for (const id of s.filter((x) => x.startsWith('street-1@'))) {
      const topic = id.slice('street-1@'.length);
      expect(TOPICS, id).toContain(topic);
      expect(id, id).not.toMatch(/-[123]$/);
      medium.set(topic, (medium.get(topic) ?? 0) + 1);
    }
  }
  console.log('street-1 topics over 120 sets:', JSON.stringify(Object.fromEntries(medium)));
});
