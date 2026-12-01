import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, api, clearBots, closeOpened, enterHall, evidence, newHv, openTemple, panelMessage, tapWorld, temple, waitStill } from './helpers';

let hv: Awaited<ReturnType<typeof newHv>> | null = null;
test.afterEach(async () => {
  if (hv) await clearBots(hv.page);
  await closeOpened();
});

test('[024:AC-6.6] TC-037 a cushion another HV sits on: the chibi does not sit, stays, message', async ({ browser }) => {
  test.setTimeout(120_000);
  hv = await newHv(browser, { viewport: HD });
  const { page } = hv;
  // bot HV ngồi bồ đoàn trống đầu tiên (0)
  await api(page, 'POST', '/api/dev/temple/bots', { count: 1, seated: 1 });
  await openTemple(page);
  await enterHall(page);
  await page.waitForTimeout(1000);
  const before = (await temple(page)).you!;
  await evidence(page, 'TC-037', 'bot');
  // 1. Chạm bồ đoàn bot đang ngồi
  await tapWorld(page, CUSHIONS[0]!);
  await expect(panelMessage(page)).toHaveText('Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.');
  const after = await waitStill(page);
  console.log('before', JSON.stringify(before), 'after', JSON.stringify(after.you));
  expect(after.you?.pose).toBe('stand');
  expect(Math.hypot(after.you!.x - before.x, after.you!.z - before.z)).toBeLessThan(0.05);
  await expect(page.getByRole('button', { name: 'Đứng dậy' })).toHaveCount(0);
  await evidence(page, 'TC-037', 1);
});
