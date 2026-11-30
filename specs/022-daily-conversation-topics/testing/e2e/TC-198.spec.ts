import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, anchors, closeOpened, evidence, inScene, nameVisibility, newHv, openTopic, panelHead, stagesViaApi, story } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.4] TC-198 reopening Khách sạn after stage 1 resumes at stage 2 in room 816 (end of the interlude after stage 1)', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // Precondition: stage 1 learnt today.
  await stagesViaApi(page, 'khach-san', 1);
  // 1. Leave S31 (map)  2. Open Khách sạn again.
  await page.goto('/giai-tri');
  await openTopic(page, 'khach-san');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('khach-san')}$`));
  await expect(page.getByText('Tiếp tục từ chặng 2/5: Gặp nhân viên buồng phòng')).toBeVisible();
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-198', 1);
  const st = await story(page);
  const a = await anchors(page);
  // Expected: the scene is room 816 (+ corridor) — the end of the interlude after stage 1 (§7 "Câu chuyện Khách sạn", edge case
  // "Khách sạn — đổi khu vực"): the chibi just inside the door of room 816, the suitcase on the rack (screenshot); the lobby and
  // the receptionist are not shown; the marker on the housekeeper at the door of room 816.
  expect(st.stage).toBe(2);
  expect(st.phase).toBe('await');
  expect(await inScene(page, a['meet:roomDoor']), 'room 816 door in the scene').toBe(true);
  expect(await inScene(page, a.you), 'chibi in the scene').toBe(true);
  expect(Math.hypot(a.you.x - a['meet:roomDoor'].x, a.you.y - a['meet:roomDoor'].y), 'chibi by the door of room 816').toBeLessThan(250);
  expect(await inScene(page, a.reception), 'lobby desk not in the scene').toBe(false);
  const names = await nameVisibility(page);
  expect(names.reception ?? false, 'no receptionist name').toBe(false);
  expect(names.housekeeper, 'housekeeper name').toBe(true);
  expect(await panelHead(page)).toBe('Chặng 2/5 · Gặp nhân viên buồng phòng 客房服务 kèfáng fúwù');
  await expect(page.getByRole('button', { name: 'Nói chuyện với Nhân viên buồng phòng' })).toBeVisible();
});
