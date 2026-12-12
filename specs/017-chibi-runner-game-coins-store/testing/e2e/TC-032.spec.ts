/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { Bot, closeOpened, dAt, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-5.2] TC-032 không có chướng ngại hay đồng xu từ 2 giây trước tới 1 giây sau hàng cổng', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const bands: { i: number; from: number; to: number; rows: any[] }[] = [];
  let cur: (typeof bands)[number] | null = null;
  while (bands.length < 5 || cur) {
    const s = await bot.step(50);
    if (s.phase === 'ended') break;
    if (s.question && (!cur || cur.i !== s.question.i)) {
      const tb = bot.runMs; // banner time (±50 ms)
      cur = { i: s.question.i, from: dAt(tb + 3000), to: dAt(tb + 6000), rows: [] };
      bands.push(cur);
    }
    if (cur) {
      for (const r of s.next ?? []) if (r.d >= cur.from + 0.6 && r.d <= cur.to - 0.6) cur.rows.push(r);
      if (s.distance > cur.to) cur = null;
    }
  }
  console.log(JSON.stringify(bands.map((b) => [b.i, Math.round(b.from), Math.round(b.to), b.rows.length])));
  expect(bands.length).toBeGreaterThanOrEqual(5);
  for (const b of bands) expect(b.rows, `câu ${b.i}: [${b.from.toFixed(1)}, ${b.to.toFixed(1)}] m`).toEqual([]);
});
