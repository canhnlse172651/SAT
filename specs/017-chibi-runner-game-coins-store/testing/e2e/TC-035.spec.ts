/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { Bot, closeOpened, dAt, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

// QA 2026-12-04: chọn câu có chướng ngại ở làn của một cổng sai trong 1 – 2 giây sau hàng cổng.
test('[017:AC-5.4] TC-035 cổng sai không tạo 2 giây miễn va chạm', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  let found = false;
  for (let n = 0; n < 12 && !found; n++) {
    const s0 = await bot.until((s) => !!s.question || s.phase === 'ended', 40_000, 100);
    if (s0.phase === 'ended') break;
    const tBanner = bot.qSeen!.at;
    // chạy (né) tới 3,2 giây sau biểu ngữ, rồi xem các hàng phía trước
    bot.o.answer = 'none';
    await bot.until(() => bot.runMs - tBanner >= 3200, 10_000, 100);
    const s = bot.last;
    const right = s.question.correct - 1;
    const gateD = dAt(tBanner + 5000);
    const lo = dAt(tBanner + 6000);
    const hi = dAt(tBanner + 7000);
    const rows = (s.next ?? []).filter((r: any) => r.obstacles && r.d > lo && r.d <= hi);
    const cand = rows.flatMap((r: any) => r.obstacles.map((o: any) => ({ d: r.d, lane: o.lane, kind: o.kind }))).find((o: any) => o.lane !== right);
    console.log(`câu ${s.question.i}: cổng ${gateD.toFixed(1)} m, lives ${s.lives}, ứng viên`, JSON.stringify(cand ?? null));
    if (!cand || s.lives !== 3) {
      bot.o.answer = 'right';
      await bot.until((x) => !x.question || x.phase === 'ended', 15_000, 100);
      continue;
    }
    found = true;
    // lái sang làn cổng sai (có chướng ngại phía sau), rồi đứng yên trong làn
    bot.o.dodge = false;
    for (let k = 0; k < 4 && bot.last.lane !== cand.lane; k++) {
      await page.keyboard.press(cand.lane < bot.last.lane ? 'ArrowLeft' : 'ArrowRight');
      await bot.step(200);
    }
    expect(bot.last.lane).toBe(cand.lane);
    // 1. qua cổng sai: 3 → 2
    const afterGate = await bot.until((x) => !x.question || x.lives < 3, 10_000, 50);
    await bot.until((x) => x.lives === 2 || x.phase === 'ended', 2_000, 50);
    expect(bot.last.lives, 'mạng sau cổng sai').toBe(2);
    void afterGate;
    await evidence(page, 'TC-035', 1);
    // 2. va chướng ngại đầu tiên sau cổng (trong 2 giây sau cổng): 2 → 1
    const tGate = bot.runMs;
    await bot.until((x) => x.lives < 2 || x.phase === 'ended' || bot.runMs - tGate > 2600, 6_000, 50);
    console.log(`va sau cổng ${(bot.runMs - tGate).toFixed(0)} ms, lives ${bot.last.lives}`);
    expect(bot.last.lives, 'cổng sai không tạo 2 giây miễn va chạm').toBe(1);
    await evidence(page, 'TC-035', 2);
  }
  expect(found, 'gặp câu có chướng ngại ở làn cổng sai 1 – 2 giây sau cổng').toBe(true);
});
