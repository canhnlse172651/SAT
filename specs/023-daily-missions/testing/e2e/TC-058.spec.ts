import { expect, test } from '@playwright/test';
import { Bot, endRun3d, start3d } from '../../../017-chibi-runner-game-coins-store/testing/e2e/helpers';
import { PHONE, closeOpened, evidence, newHv, notice, preset, resetClock } from './helpers';

test.afterEach(closeOpened);

const TEXT = 'Hoàn thành nhiệm vụ "Chơi 1 lượt Chạy cùng chibi"! Mở Nhiệm vụ trên bản đồ để nhận +30 xu.';

// V26-96: every run is 3D. The run is driven on the page clock with 017's QA bot (keys like a player): one question
// answered at its gates, then "Tạm dừng" → "Kết thúc lượt"; the server clock is moved on by the running time first.
test('[023:AC-12.1] TC-058 a 3D run with 1 answer, "Kết thúc lượt": on S23 ≤ 3 s "Hoàn thành nhiệm vụ "Chơi 1 lượt Chạy cùng chibi"! Mở Nhiệm vụ trên bản đồ để nhận +30 xu."', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  try {
    await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
    // S27 → "Vào chơi" (3D)
    await start3d(page);
    const bot = new Bot(page, { dodge: true, answer: 'right' });
    await bot.until((s) => !!s.question, 60_000, 100);
    await bot.until((s) => !s.question, 20_000, 100);
    // "Kết thúc lượt" → the S23 panel "Kết thúc lượt"
    await endRun3d(page, bot);
    let found = -1;
    for (let k = 0; k < 30; k++) {
      await page.clock.runFor(100);
      await page.waitForTimeout(100);
      if (((await notice(page).textContent().catch(() => null)) ?? '').trim() === TEXT) {
        found = (k + 1) * 100;
        break;
      }
    }
    console.log('notice after ≈', found, 'ms (page time)');
    expect(found, 'the notice within 3 s').toBeGreaterThan(0);
    await expect(notice(page)).toHaveText(TEXT);
    await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\/luot-choi/);
    await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
    await evidence(page, 'TC-058', 1);
  } finally {
    await resetClock(page);
  }
});
