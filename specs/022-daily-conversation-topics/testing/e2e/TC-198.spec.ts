import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, anchors, closeOpened, evidence, nameVisibility, newHv, openTopic, stagesViaApi, story } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.4] TC-198 reopening Khách sạn after stage 1 resumes at stage 2 with the chibi at the lift', async ({ browser }) => {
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
  const box = (await page.locator('.story-stage').boundingBox())!;
  const inView = (p: { x: number; y: number }) => p.x >= 0 && p.x <= box.width && p.y >= 0 && p.y <= box.height;
  // Expected: the chibi stands at the lift (no suitcase), the receptionist behind the desk.
  expect(st.at, `data-story at = ${st.at}`).toBe('lift');
  expect(inView(a.reception), `receptionist at ${a.reception.x},${a.reception.y} in the window`).toBe(true);
  expect((await nameVisibility(page)).reception).toBe(true);
});
