import { expect, test, type Request } from '@playwright/test';
import { call, city, closeOpened, dismissBoxes, evidence, onlineButton, openCity, playersDialog, state, waitScene } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-9.10] TC-115 one city stream per page: lobby round trips and two quick drops never leave more than 1 open /api/city/stream; B sees A once', async ({ browser }) => {
  test.setTimeout(300_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  const open = new Set<Request>();
  let max = 0;
  const log: string[] = [];
  a!.page.on('request', (r) => {
    if (!r.url().includes('/api/city/stream')) return;
    open.add(r);
    max = Math.max(max, open.size);
    log.push(`+${open.size}`);
  });
  const done = (r: Request) => {
    if (open.delete(r)) log.push(`-${open.size}`);
  };
  a!.page.on('requestfinished', done);
  a!.page.on('requestfailed', done);
  await openCity(a!.page);
  await openCity(b!.page);
  const bSeesAOnce = async () => {
    await expect(onlineButton(b!.page)).toHaveText(/Đang online: 2/, { timeout: 10_000 });
    expect(((await state(b!.page)).players ?? []).filter((p: any) => p.id === a!.id).length).toBe(1);
  };
  // 1. lobby and back, 3 times
  for (let k = 0; k < 3; k++) {
    await a!.page.locator('.village-label[data-item="runner"]').click();
    await expect(a!.page.getByRole('button', { name: 'Vào chơi' })).toBeVisible({ timeout: 60_000 });
    console.log('TC-115 in lobby', k + 1, 'open streams', open.size);
    expect(open.size, `open streams in the lobby (${k + 1})`).toBeLessThanOrEqual(1);
    await a!.page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
    await waitScene(a!.page);
    await expect.poll(async () => (await state(a!.page)).connection, { timeout: 30_000 }).toBe('online');
    await dismissBoxes(a!.page);
    expect(open.size, `open streams back on the map (${k + 1})`).toBeLessThanOrEqual(1);
    await bSeesAOnce();
  }
  // 2. two drops 0,5 s apart, wait for the reconnection
  await call(a!.page, 'POST', '/api/dev/city/drop');
  await a!.page.waitForTimeout(500);
  await call(a!.page, 'POST', '/api/dev/city/drop');
  await a!.page.waitForTimeout(1000);
  await expect.poll(async () => (await state(a!.page)).connection, { timeout: 20_000 }).toBe('online');
  await a!.page.waitForTimeout(2000);
  console.log('TC-115 stream log', log.join(' '), 'max', max);
  expect(max, 'at most 1 open /api/city/stream at any time').toBeLessThanOrEqual(1);
  // 3. B: "Đang online: 2", A once in the list
  await bSeesAOnce();
  await onlineButton(b!.page).click();
  await expect(playersDialog(b!.page).locator(`[data-player="${a!.id}"]`)).toHaveCount(1);
  await evidence(b!.page, 'TC-115', 1);
});
