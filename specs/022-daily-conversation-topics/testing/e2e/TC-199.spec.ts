import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, inScene, newHv, openTopic, panelHead, playStage, watchInterlude } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.1] TC-199 hotel stage order and the interlude after stage 1 (lift, dim, room 816)', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openTopic(page, 'khach-san');
  // 1. Learn stage 1.
  await playStage(page);
  await expect(page.locator('.story-panel__notice')).toHaveText('Đã xong chặng 1/5: Nhận phòng');
  // 2. The interlude: to the lift, the lobby dims and lights up again at the corridor / room 816, then "Chặng 2/5".
  const frames = await watchInterlude(page, 'TC-199', 'i1');
  const ats = frames.map((f) => f.at);
  expect(ats, ats.join(',')).toContain('lift');
  // no "Nói chuyện với …" of the next stage before the interlude is over
  expect(frames.filter((f) => f.phase === 'interlude' && f.phase2 === 'interlude').every((f) => !/Nói chuyện với/.test(f.panel))).toBe(true);
  expect(await inScene(page, (await anchors(page))['meet:roomDoor']), 'room 816 door in the scene').toBe(true);
  expect(await inScene(page, (await anchors(page)).reception), 'lobby desk no longer in the scene').toBe(false);
  await expect(page.getByText('Chặng 2/5', { exact: true })).toBeVisible();
  await evidence(page, 'TC-199', 1);
  // 3. On to stage 5, in this order.
  const order = ['Gặp nhân viên buồng phòng', 'Báo phòng có vấn đề', 'Gọi đồ ăn lên phòng', 'Trả phòng'];
  for (let s = 2; s <= 5; s++) {
    expect(await panelHead(page)).toContain(`Chặng ${s}/5 · ${order[s - 2]}`);
    await playStage(page);
    if (s < 5) {
      const f = await watchInterlude(page);
      expect(f.filter((x) => x.phase === 'interlude' && x.phase2 === 'interlude').every((x) => !/Nói chuyện với/.test(x.panel))).toBe(true);
    }
  }
  await expect(page.getByRole('button', { name: 'Xem tổng kết' })).toBeVisible();
  await evidence(page, 'TC-199', 2);
});
