/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { Bot, closeOpened, evidence, gameState, lives, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

async function swipe(page: Page, dx: number, dy: number) {
  const b = (await page.locator('[data-testid="run-stage"]').boundingBox())!;
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2);
  await page.mouse.move(x + dx, y + dy);
  await page.mouse.up();
}
const keyAct = (k: string) => async (p: Page) => p.keyboard.press(k);
const swipeAct = (dy: number) => async (p: Page) => swipe(p, 0, dy);

/** Steers into the lane of the next obstacle of `kind`, acts (jump / slide) just before it and reports lives before / after. */
async function clearWith(bot: Bot, kind: 'low' | 'high', act: (p: Page) => Promise<void>) {
  const page = bot.page;
  for (let tries = 0; tries < 1500; tries++) {
    const s = bot.last ?? (await gameState(page));
    const rows = (s.next ?? []).filter((r: any) => r.obstacles);
    const first = rows[0];
    const ahead = first ? first.d - s.distance : 99;
    const mine = first?.obstacles.find((o: any) => o.kind === kind);
    const others = first?.obstacles.filter((o: any) => o.lane !== mine?.lane) ?? [];
    if (!s.question && mine && ahead > 6 && ahead < 30 && others.length < 3) {
      // drive into that lane, then act right before the row
      bot.o.dodge = false;
      bot.o.answer = 'none';
      const before = await lives(page);
      for (let k = 0; k < 200; k++) {
        const st = await bot.step(50);
        if (st.distance > first.d) break; // missed it: try the next one
        if (st.lane !== mine.lane) {
          await page.keyboard.press(mine.lane < st.lane ? 'ArrowLeft' : 'ArrowRight');
          continue;
        }
        const left = first.d - st.distance;
        if (left <= 8 * st.speedFactor * 0.3) {
          await act(page);
          for (let j = 0; j < 40; j++) {
            const after = await bot.step(50);
            if (after.distance > first.d + 1) break;
          }
          await page.waitForTimeout(200);
          bot.o.dodge = true;
          bot.o.answer = 'right';
          return { before, after: await lives(page) };
        }
      }
    }
    bot.o.dodge = true;
    bot.o.answer = 'right';
    await bot.step(100);
  }
  throw new Error(`no ${kind} obstacle found`);
}

test('[017:AC-4.3] TC-026 đổi làn, nhảy, cúi bằng phím và vuốt; không ra ngoài làn biên', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: false, answer: 'none' });
  // the state is published every 100 ms of page time (≤ 10 Hz): read it after 2 publishes so a just-made move shows
  const lane = async () => {
    await bot.step(100);
    return (await bot.step(100)).lane;
  };
  expect(await lane()).toBe(0);
  // phím ← ← → → →
  await page.keyboard.press('ArrowLeft');
  expect(await lane()).toBe(-1);
  await page.keyboard.press('ArrowLeft');
  expect(await lane()).toBe(-1);
  await page.keyboard.press('ArrowRight');
  expect(await lane()).toBe(0);
  await page.keyboard.press('ArrowRight');
  expect(await lane()).toBe(1);
  await page.keyboard.press('ArrowRight');
  expect(await lane()).toBe(1);
  // vuốt trái / phải (≥ 24 px)
  await swipe(page, -60, 0);
  expect(await lane()).toBe(0);
  await swipe(page, -60, 0);
  expect(await lane()).toBe(-1);
  await swipe(page, -60, 0);
  expect(await lane()).toBe(-1);
  await swipe(page, 60, 0);
  expect(await lane()).toBe(0);
  await evidence(page, 'TC-026', 1);
  // nhảy (↑, Space, vuốt lên) qua chướng ngại thấp; cúi (↓, vuốt xuống) dưới chướng ngại cao: không mất mạng
  bot.o.dodge = true;
  bot.o.answer = 'right';
  const results: Record<string, any> = {};
  results['↑'] = await clearWith(bot, 'low', keyAct('ArrowUp'));
  results['Space'] = await clearWith(bot, 'low', keyAct(' '));
  results['vuốt lên'] = await clearWith(bot, 'low', swipeAct(-60));
  results['↓'] = await clearWith(bot, 'high', keyAct('ArrowDown'));
  results['vuốt xuống'] = await clearWith(bot, 'high', swipeAct(60));
  console.log(JSON.stringify(results));
  for (const [k, r] of Object.entries(results)) expect(r.after, `${k}: mạng ${r.before} → ${r.after}`).toBe(r.before);
  await evidence(page, 'TC-026', 2);
});
