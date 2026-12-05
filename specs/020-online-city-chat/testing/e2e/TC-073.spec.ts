import { expect, test } from '@playwright/test';
import { channelIcon, chatInput, city, closeOpened, evidence, foldButton, openCity, panel, postAll, rawJoin, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-11.3] TC-073 a polite live region reads "{Tên}: {nội dung}" for a private message (even folded) and for a channel message while "Kênh chung" is open, not once folded', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  await openCity(a!.page);
  await openCity(b!.page);
  const C = { hv: c!, cid: await rawJoin(c!) };
  await startChat(a!, b!);
  const live = a!.page.locator('[aria-live="polite"]');
  const said = async () => (await live.allInnerTexts()).join(' | ');
  // "Kênh chung" open, the private tab not shown (folded)
  await a!.page.locator('button[role="tab"][data-tab="channel"]').click();
  // 1. B sends a private message
  await chatInput(b!.page, 'Trần An').fill('Riêng tư nhé');
  await chatInput(b!.page, 'Trần An').press('Enter');
  await expect.poll(said).toContain('Lê Bích: Riêng tư nhé');
  // 2. C sends a channel message
  await postAll([C], ['Chào kênh']);
  await expect.poll(said).toContain('Phạm Cường: Chào kênh');
  await evidence(a!.page, 'TC-073', 1);
  // 3. A folds; C sends again
  await foldButton(a!.page).click();
  await expect(panel(a!.page)).toBeHidden();
  await postAll([C], ['Không đọc tin này']);
  await a!.page.waitForTimeout(1500);
  expect(await said()).not.toContain('Không đọc tin này');
  // the private one is read even when folded
  await chatInput(b!.page, 'Trần An').fill('Vẫn đọc khi thu gọn');
  await chatInput(b!.page, 'Trần An').press('Enter');
  await expect.poll(said).toContain('Lê Bích: Vẫn đọc khi thu gọn');
  void channelIcon;
});
