import { expect, test } from '@playwright/test';
import { axe } from './a11y';
import { inviteFromList, HD, blockedDialog, card, channelTab, chatTab, city, closeOpened, contrastAudit, evidence, goOffline, inviteBox, menu, nameTag, onlineButton, openChannel, openCity, optionsButton, sayChannel, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:NFR-8] TC-082 axe: 0 AA violations on the chat elements; contrast over black / white backgrounds; own message and selected tab not by colour alone', async ({ browser }) => {
  test.setTimeout(300_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường'], { viewport: HD });
  for (const hv of [a!, b!, c!]) await openCity(hv.page);
  await sayChannel(b!.page, 'Tin của Bích');
  const found: string[] = [];
  const run = async (what: string, sel?: string) => {
    // the state a user reads: wait for the opening animations (e.g. the invitation box's "overlay-rise") to finish —
    // axe measured mid-animation reports a contrast failure on the half-faded "Đồng ý"
    await a!.page.evaluate(() =>
      Promise.all(document.getAnimations().filter((x) => x.effect?.getTiming().iterations !== Infinity).map((x) => x.finished.catch(() => undefined))),
    );
    found.push(...(await axe(a!.page, sel)).map((v) => `${what}: ${v}`));
  };
  await run('S26 with the round buttons', '.city-layer');
  // invitation box
  await inviteFromList(c!.page, a!.id);
  await expect(inviteBox(a!.page)).toBeVisible();
  await run('invitation', '.overlay__panel.city-invite');
  await inviteBox(a!.page).getByRole('button', { name: 'Từ chối' }).click();
  await a!.page.waitForTimeout(1200);
  await startChat(a!, b!);
  await sayChannel(a!.page, 'Tin của An');
  await chatTab(a!.page).click();
  await run('panel (private tab)', 'section.city-panel');
  await optionsButton(a!.page).click();
  await run('Tùy chọn menu', 'section.city-panel');
  await a!.page.keyboard.press('Escape');
  await channelTab(a!.page).click();
  await run('panel (channel tab)', 'section.city-panel');
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Danh sách chặn' }).click();
  await run('block list', '.overlay__panel');
  await a!.page.keyboard.press('Escape');
  await a!.page.getByRole('button', { name: 'Thu gọn' }).click();
  await onlineButton(a!.page).click();
  await run('players list', '.overlay__panel.city-players');
  await a!.page.keyboard.press('Escape');
  await nameTag(a!.page, 'Phạm Cường').click();
  await expect(card(a!.page, 'Phạm Cường')).toBeVisible();
  await run('player card', '.overlay__panel.city-card');
  await a!.page.keyboard.press('Escape');
  // own message / selected tab not by colour only
  await openChannel(a!.page);
  const mine = a!.page.locator('#city-tabpanel-channel li.city-message--mine');
  expect(await mine.locator('.city-message__meta').innerText()).toContain('Bạn');
  await expect(channelTab(a!.page)).toHaveAttribute('aria-selected', 'true');
  // contrast over black / white
  for (const bg of ['#000000', '#ffffff'] as const) found.push(...(await contrastAudit(a!.page, bg)).map((x) => `contrast ${bg}: ${x}`));
  await evidence(a!.page, 'TC-082', 1);
  // connection line
  await goOffline(a!);
  await expect(a!.page.getByText('Mất kết nối. Đang kết nối lại…')).toBeVisible({ timeout: 5000 });
  await run('connection line', '.city-layer');
  await a!.ctx.setOffline(false);
  void blockedDialog;
  console.log('TC-082 found', JSON.stringify(found, null, 1));
  expect(found).toEqual([]);
});
