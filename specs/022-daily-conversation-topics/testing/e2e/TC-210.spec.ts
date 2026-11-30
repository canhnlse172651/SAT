import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openTopic, playStory, youTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] [022:AC-11.11] TC-210 Trà sữa & cà phê: counters, tables, the wrong drink at the pick-up counter', async ({ browser }) => {
  test.setTimeout(360_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. Open S31 (order counter with 奶茶 · 咖啡 board, bar with coffee machine, pick-up counter, ≥ 3 small tables: picture).
  await openTopic(page, 'tra-sua-ca-phe');
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-210', 1);
  // 2. Learn the 3 stages; history of stage 3.
  const seen = await playStory(page, 'TC-210', 3);
  expect(seen.heads[2]).toContain('Chặng 3/3 · Đồ uống bị làm nhầm');
  expect(seen.history[2]).toContain('我点的是五分糖，可是这杯太甜了。');
  expect(seen.history[2]).toContain('您的奶茶，五分糖。真不好意思！');
  // stage 3 takes place at the pick-up counter; after stage 2 the chibi sits at its table
  expect(youTo(seen.endA[1], 'table'), 'chibi at its table after interlude 2').toBeLessThan(80);
});
