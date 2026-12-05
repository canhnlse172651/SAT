import { expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, anchors, closeOpened, evidence, nameVisibility, newHv, openTopic, panelHead, playStage, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.9] [022:AC-17.1] TC-206 the phone callers of stages 3 and 4: no figure, name only when marked or speaking', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // Precondition: at stage 3 of Khách sạn.
  await stagesViaApi(page, 'khach-san', 2);
  await openTopic(page, 'khach-san');
  expect(await panelHead(page)).toContain('Chặng 3/5 · Báo phòng có vấn đề');
  await page.waitForTimeout(1200);
  // 1. Before the stage: the caller carries the marker → name shown; no figure (anchor = the phone).
  const a = await anchors(page);
  expect(a.receptionPhone.x).toBe(a.roomService.x); // both callers sit on the bedside phone, no own figure
  expect((await nameVisibility(page)).receptionPhone).toBe(true);
  await expect(page.locator('.story-name--receptionPhone')).toHaveText('Lễ tân (qua điện thoại) · 前台 qiántái');
  expect((await nameVisibility(page)).roomService).toBe(false);
  await evidence(page, 'TC-206', 1);
  // 2. "Nói chuyện với Lễ tân (qua điện thoại)": walks to "Điện thoại cạnh giường", bubble over the phone.
  await page.getByRole('button', { name: 'Nói chuyện với Lễ tân (qua điện thoại)' }).click();
  await waitPhase(page, ['stage']);
  expect((await story(page)).at).toBe('phone');
  const bubble = page.locator('.story-bubble');
  await expect(bubble).toContainText('您好，前台。请问有什么事？', { timeout: 15_000 });
  await expect(bubble).toHaveAttribute('data-speaker', 'receptionPhone');
  await evidence(page, 'TC-206', 2);
  // mid-stage: after the HV's own reply is the latest line, the caller's name is hidden
  const right = page.locator('.conv-option[data-right="true"][data-state="open"]').first();
  await expect(right).toBeVisible({ timeout: 15_000 });
  await right.click();
  await expect(bubble).toHaveAttribute('data-speaker', 'you');
  expect((await nameVisibility(page)).receptionPhone, 'caller name hidden while the latest line is the HV\'s').toBe(false);
  await expect(bubble).toHaveAttribute('data-speaker', 'receptionPhone', { timeout: 10_000 });
  expect((await nameVisibility(page)).receptionPhone, 'caller name shown while the latest line is theirs').toBe(true);
  // 3. On to stage 4.
  await playStage(page);
  await afterInterlude(page);
  expect(await panelHead(page)).toContain('Chặng 4/5 · Gọi đồ ăn lên phòng');
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ phòng (qua điện thoại)' }).click();
  await waitPhase(page, ['stage']);
  await expect(bubble).toHaveAttribute('data-speaker', 'roomService', { timeout: 15_000 });
  expect((await nameVisibility(page)).roomService).toBe(true);
  await expect(page.locator('.story-name--roomService')).toHaveText('Phục vụ phòng (qua điện thoại) · 客房送餐 kèfáng sòngcān');
  await evidence(page, 'TC-206', 3);
  // turns and hints as with a drawn character; the history lists their lines under their role name
  const wrong = page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first();
  await expect(wrong).toBeVisible({ timeout: 15_000 });
  await wrong.click();
  await expect(page.locator('.conv-hint')).toContainText('Chưa đúng');
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  await expect(page.locator('.story-history')).toContainText('Phục vụ phòng (qua điện thoại)');
  await expect(page.locator('.story-history')).toContainText('Lễ tân (qua điện thoại)');
  await evidence(page, 'TC-206', 4);
});
