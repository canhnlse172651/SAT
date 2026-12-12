/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.6] TC-029 va chướng ngại: −1 mạng, 2 giây không trừ thêm', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  // chờ tới khi hai hàng chướng ngại kế tiếp cách nhau < 1,9 giây, rồi lao vào chúng
  let lastAnswer: number | null = null;
  let hadQ = false;
  for (let k = 0; k < 4000; k++) {
    const s = await bot.step(50);
    if (hadQ && !s.question) lastAnswer = bot.runMs;
    hadQ = !!s.question;
    // xa cổng của câu hỏi (đoạn quanh cổng không có chướng ngại): trước 7 giây hoặc < 14 giây sau câu trả lời
    const calm = bot.runMs < 7000 || (lastAnswer !== null && bot.runMs - lastAnswer < 14_000);
    if (!calm) continue;
    const rows = (s.next ?? []).filter((r: any) => r.obstacles && r.d - s.distance > 5);
    const speed = 8 * s.speedFactor;
    if (!s.question && rows.length >= 2 && (rows[1].d - rows[0].d) / speed < 1.9) break;
  }
  bot.o.seek = true;
  // mỗi lần cắt qua một hàng khi đang ở làn có chướng ngại = một va chạm; ghi mạng sau đó
  const crosses: { t: number; d: number; livesBefore: number; lives: number }[] = [];
  let prev: any = bot.last;
  for (let k = 0; k < 800 && crosses.filter((c) => c.lives < c.livesBefore).length < 2 && bot.last.phase === 'running'; k++) {
    const s = await bot.step(50);
    for (const r of prev.next ?? [])
      if (r.obstacles && r.d > prev.distance && r.d <= s.distance && r.obstacles.some((o: any) => o.lane === s.lane))
        crosses.push({ t: Math.round(bot.runMs), d: r.d, livesBefore: prev.lives, lives: s.lives });
    prev = s;
  }
  console.log(JSON.stringify(crosses));
  const first = crosses.findIndex((c) => c.lives < c.livesBefore);
  expect(first).toBeGreaterThanOrEqual(0);
  const h1 = crosses[first]!;
  expect([h1.livesBefore, h1.lives], 'bước 1: 3 → 2').toEqual([3, 2]);
  const inGrace = crosses.filter((c, i) => i > first && c.t - h1.t < 2000);
  expect(inGrace.length, 'bước 2: có va chạm thứ hai trong 2 giây').toBeGreaterThan(0);
  for (const c of inGrace) expect(c.lives, 'bước 2: vẫn 2 mạng').toBe(2);
  const later = crosses.find((c, i) => i > first && c.t - h1.t > 2000);
  expect(later, 'bước 3: va chạm sau 2 giây').toBeTruthy();
  expect(later!.lives, 'bước 3: còn 1 mạng').toBe(1);
  await evidence(page, 'TC-029');
});
