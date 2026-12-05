/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.4] TC-027 xu và chướng ngại luôn tránh được; tốc độ tăng tới tối đa gấp 2', async ({ browser }) => {
  test.setTimeout(900_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const samples: { t: number; speedFactor: number; next: any[] }[] = [];
  const rows = new Map<number, any>();
  let coinRows = 0;
  let nextSample = 0;
  while (bot.runMs < 200_000) {
    const s = await bot.step(100);
    if (s.phase === 'ended') break;
    for (const r of s.next ?? []) {
      if (r.obstacles) rows.set(r.d, r);
      else if (!rows.has(r.d)) {
        rows.set(r.d, r);
        coinRows++;
      }
    }
    if (bot.runMs >= nextSample) {
      samples.push({ t: Math.round(bot.runMs / 1000), speedFactor: s.speedFactor, next: s.next });
      nextSample += 10_000;
    }
  }
  console.log(JSON.stringify(samples.map((x) => [x.t, x.speedFactor])));
  console.log('lives', bot.last.lives, 'phase', bot.last.phase, 'runMs', Math.round(bot.runMs));
  await evidence(page, 'TC-027');
  const obstacleRows = [...rows.values()].filter((r) => r.obstacles);
  expect(coinRows).toBeGreaterThan(0);
  expect(obstacleRows.length).toBeGreaterThan(0);
  // mỗi hàng chướng ngại có ít nhất một cách tránh: một làn trống, hoặc một chướng ngại nhảy / cúi qua được
  for (const r of obstacleRows) {
    const free = [-1, 0, 1].some((l) => !r.obstacles.some((o: any) => o.lane === l));
    const soft = r.obstacles.some((o: any) => o.kind !== 'block');
    expect(free || soft, `hàng ở ${r.d} m: ${JSON.stringify(r.obstacles)}`).toBe(true);
  }
  expect(bot.runMs, 'đủ 200 giây chạy (bot né)').toBeGreaterThanOrEqual(190_000);
  for (let k = 1; k < samples.length; k++) expect(samples[k]!.speedFactor).toBeGreaterThanOrEqual(samples[k - 1]!.speedFactor);
  for (const x of samples) expect(x.speedFactor).toBeLessThanOrEqual(2);
  const at180 = samples.find((x) => x.t >= 180)!;
  expect(at180.speedFactor).toBeGreaterThanOrEqual(1.99);
  const at90 = samples.find((x) => x.t >= 90)!;
  expect(at90.speedFactor).toBeGreaterThan(1.3);
  expect(at90.speedFactor).toBeLessThan(1.7);
});
