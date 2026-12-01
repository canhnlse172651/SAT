import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-3.4] TC-019 keyboard: the last row is "Chùa", position 10 of 10, Enter walks there', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openMap(page);
  // 1. Tab tới "Chỉ đường", Enter
  const guide = page.getByRole('button', { name: 'Chỉ đường' });
  let found = false;
  for (let i = 0; i < 60 && !found; i++) {
    await page.keyboard.press('Tab');
    found = await guide.evaluate((e) => e === document.activeElement);
  }
  expect(found).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toBeVisible();
  // 2. Mũi tên xuống tới dòng cuối
  const focused = page.locator(':focus');
  await expect(focused).toHaveAccessibleName('Khu trò chơi');
  for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowDown');
  await expect(focused).toHaveAttribute('role', 'menuitem');
  await expect(focused).toHaveAccessibleName('Chùa');
  // the position a screen reader reads (accessibility tree: posinset / setsize)
  const cdp = await page.context().newCDPSession(page);
  const tree = await cdp.send('Accessibility.getFullAXTree');
  const node = tree.nodes.find((n: any) => n.role?.value === 'menuitem' && n.name?.value === 'Chùa');
  console.log('AX node', JSON.stringify(node?.properties));
  const prop = (k: string) => node?.properties?.find((p: any) => p.name === k)?.value?.value;
  const attrs = await focused.evaluate((e) => ({ pos: e.getAttribute('aria-posinset'), size: e.getAttribute('aria-setsize') }));
  console.log('posinset/setsize', JSON.stringify({ attrs, ax: { pos: prop('posinset'), size: prop('setsize') } }));
  const pos = Number(attrs.pos ?? prop('posinset'));
  const size = Number(attrs.size ?? prop('setsize'));
  await evidence(page, 'TC-019', 1);
  expect([pos, size]).toEqual([10, 10]);
  // Enter walks to the temple
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('temple');
  const door = (await village(page)).doors.temple;
  expect((await village(page)).goal).toEqual({ x: door[0], z: door[1] });
  await expect.poll(async () => (await village(page)).player.walking).toBe(true);
});
