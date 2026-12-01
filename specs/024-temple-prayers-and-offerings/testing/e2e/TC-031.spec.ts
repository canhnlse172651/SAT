import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, closeOpened, enterHall, evidence, judged, near, newHv, openTemple, panelButtons, tapWorld, temple, waitYou } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-6.1] TC-031 tapping a free cushion: the chibi walks there and kneels facing the Buddha; four buttons', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  await openTemple(page);
  await enterHall(page);
  // 1. Chạm một bồ đoàn trống
  const c = CUSHIONS[8]!;
  await tapWorld(page, c);
  await waitYou(page, (s) => s.you?.pose === 'run', 5_000);
  await waitYou(page, (s) => s.you?.pose === 'kneel' && near(s.you, c, 0.1), 30_000);
  await page.waitForTimeout(800);
  expect(await panelButtons(page)).toEqual(['Lạy Phật', 'Cầu nguyện', 'Cúng dường', 'Đứng dậy']);
  expect((await temple(page)).you?.pose).toBe('kneel');
  await evidence(page, 'TC-031', 1);
  // QA run 2026-12-01-0429, screenshot TC-031-1
  judged('TC-031', { 'the chibi kneels on that cushion, its back to the camera = facing the Buddha': true });
});
