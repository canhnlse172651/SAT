import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, closeOpened, enterHall, evidence, near, newHv, openTemple, panelButtons, panelLine, sitOn, temple, waitStill } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-6.3] TC-034 "Đứng dậy": the chibi stands beside the cushion, panel of AC-5.4, the cushion is free for another HV', async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await newHv(browser, { viewport: HD });
  await openTemple(a.page);
  await enterHall(a.page);
  const id = 3;
  await sitOn(a.page, id);
  // 1. Chọn "Đứng dậy"
  await a.page.getByRole('button', { name: 'Đứng dậy' }).click();
  const s = await waitStill(a.page);
  expect(s.you?.pose).toBe('stand');
  const c = CUSHIONS[id]!;
  const d = Math.hypot(s.you!.x - c.x, s.you!.z - c.z);
  console.log('stood at', JSON.stringify(s.you), 'distance to cushion', d.toFixed(2));
  expect(d).toBeGreaterThan(0.2);
  expect(d).toBeLessThan(1.2);
  expect(await panelLine(a.page)).toBe('Chạm một bồ đoàn trống để ngồi xuống lạy Phật.');
  expect(await panelButtons(a.page)).toEqual(['Ngồi vào bồ đoàn', 'Ra sân chùa']);
  await evidence(a.page, 'TC-034', 1);
  // the cushion is free: another HV of the workspace sits on it
  const b = await newHv(browser, { viewport: HD });
  await openTemple(b.page);
  await enterHall(b.page);
  await sitOn(b.page, id);
  expect(near((await temple(b.page)).you, c, 0.1)).toBe(true);
  await expect(b.page.getByText('Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.')).toHaveCount(0);
  await evidence(b.page, 'TC-034', 2);
});
