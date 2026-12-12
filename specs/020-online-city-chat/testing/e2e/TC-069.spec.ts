import { expect, test } from '@playwright/test';
import { api, blockedDialog, channelTexts, city, closeOpened, db, evidence, menu, openChannel, openCity, optionsButton, player, sayChannel, within } from './helpers';
import { ObjectId } from 'mongodb';

test.afterEach(closeOpened);

test('[020:AC-10.6] TC-069 the GV deleting B disconnects B within 2 s (AC-1.9), removes B\'s messages from every channel at once, drops B from A\'s block list and purges B\'s messages, blocks and rules acknowledgement', async ({ browser }) => {
  test.setTimeout(180_000);
  const { g, hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  await openCity(b!.page);
  await sayChannel(b!.page, 'Tin của Bích sẽ bị xóa');
  await api(b!.page, 'POST', '/api/city/blocks', { userId: c!.id });
  await api(a!.page, 'POST', '/api/city/blocks', { userId: b!.id });
  await openCity(c!.page);
  await openChannel(c!.page);
  await expect.poll(() => channelTexts(c!.page)).toEqual(['Tin của Bích sẽ bị xóa']);
  await openCity(a!.page);
  // 1. the GV deletes B (T11 action)
  await api(g.page, 'DELETE', `/api/students/${b!.id}`);
  const gone = await within(async () => !(await player(c!.page, b!.id)), 15_000, 25);
  console.log('TC-069 gone ms', gone);
  expect(gone).toBeLessThanOrEqual(2000);
  await expect.poll(() => channelTexts(c!.page), { timeout: 2000 }).toEqual([]);
  await evidence(c!.page, 'TC-069', 1);
  await openChannel(a!.page);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Danh sách chặn' }).click();
  await expect(blockedDialog(a!.page).getByText('Bạn chưa chặn ai.')).toBeVisible();
  // MongoDB
  const { client, db: d } = await db();
  try {
    const id = new ObjectId(b!.id);
    for (const c2 of await d.listCollections().toArray()) {
      if (!/city/i.test(c2.name)) continue;
      const n = await d.collection(c2.name).countDocuments({ $or: [{ userId: id }, { blockedId: id }] });
      expect(n, `${c2.name} still holds B`).toBe(0);
    }
  } finally {
    await client.close();
  }
});
