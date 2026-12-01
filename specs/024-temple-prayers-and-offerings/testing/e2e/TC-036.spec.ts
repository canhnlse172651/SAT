import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, closeOpened, enterHall, evidence, judged, near, newHv, openTemple, panelButtons, panelMessage, sitOn, tapWorld, temple, waitStill, waitYou } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-6.5] TC-036 the practice buttons only while kneeling; the HV holds at most one cushion', async ({ browser }) => {
  test.setTimeout(180_000);
  // another HV of the workspace (B) watches the hall
  const b = await newHv(browser, { viewport: HD });
  await openTemple(b.page);
  await enterHall(b.page);
  const a = await newHv(browser, { viewport: HD });
  await openTemple(a.page);
  await enterHall(a.page);
  // 1. Xem bảng dưới (ở "Chánh điện", chưa ngồi, còn bồ đoàn trống)
  const standing = await panelButtons(a.page);
  console.log('standing panel', JSON.stringify(standing));
  for (const x of ['Lạy Phật', 'Cầu nguyện', 'Cúng dường']) expect(standing).not.toContain(x);
  await evidence(a.page, 'TC-036', 1);
  // 2. Ngồi (bồ đoàn 2), rồi chạm bồ đoàn khác (8): nhân vật sang bồ đoàn mới, không giữ bồ đoàn cũ
  await sitOn(a.page, 2);
  expect(await panelButtons(a.page)).toEqual(['Lạy Phật', 'Cầu nguyện', 'Cúng dường', 'Đứng dậy']);
  await tapWorld(a.page, CUSHIONS[8]!);
  await waitYou(a.page, (s) => s.you?.pose === 'kneel' && near(s.you, CUSHIONS[8]!, 0.15), 30_000);
  await evidence(a.page, 'TC-036', 2);
  // what B sees: one chibi of A (one name), on cushion 8; cushion 2 is free again
  await b.page.waitForTimeout(1500);
  await expect(b.page.locator('.temple-name')).toHaveCount(1);
  await evidence(b.page, 'TC-036', 3);
  // QA run 2026-12-01-0429, TC-036-3 (B's screen)
  judged('TC-036', { "B's hall shows A's chibi kneeling on one cushion only (row 2, column 3), cushion 2 empty": true });
  await sitOn(b.page, 2);
  await b.page.getByRole('button', { name: 'Đứng dậy' }).click();
  await waitYou(b.page, (s) => s.you?.pose === 'stand');
  await tapWorld(b.page, CUSHIONS[8]!);
  await expect(panelMessage(b.page)).toHaveText('Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.');
  const s = await waitStill(b.page);
  expect(s.you?.pose).not.toBe('kneel');
  expect((await temple(a.page)).you?.pose).toBe('kneel');
  await evidence(b.page, 'TC-036', 4);
});
