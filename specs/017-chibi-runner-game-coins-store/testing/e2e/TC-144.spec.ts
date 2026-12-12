import { expect, test, type Page } from '@playwright/test';
import { closeOpened, hvOf, isolatedHv, LOBBY, S24, wallet } from './helpers';

test.afterAll(closeOpened);

const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(a.length * 0.95) - 1]!;

async function throttle(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 10e6 / 8 });
}

test('[017:NFR-1] TC-144 sảnh trò chạy và S24: phần không 3D p95 ≤ 2 s, phần 3D p95 ≤ 3 s (360 px, 10 Mbps / 40 ms, 20 lần)', async ({ browser }) => {
  test.setTimeout(600_000);
  const h = await isolatedHv(browser, { viewport: { width: 360, height: 780 } });
  void hvOf;
  await wallet(h.page, { balance: 1250 });
  const page = h.page;
  await throttle(page);
  const lobby = { content: [] as number[], d3: [] as number[] };
  const store = { content: [] as number[], d3: [] as number[] };
  for (let k = 0; k < 20; k++) {
    let t0 = Date.now();
    await page.goto(LOBBY, { waitUntil: 'commit' });
    await expect(page.locator('.lobby__balance')).toHaveText('1.250 xu', { timeout: 15_000 });
    await expect(page.getByText(/^Hôm nay: /)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/^Kỷ lục: /)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Cài đặt').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('heading', { name: 'Chạy cùng chibi' })).toBeVisible();
    lobby.content.push(Date.now() - t0);
    await expect(page.locator('.lobby .chibi-stage__canvas canvas')).toBeAttached({ timeout: 15_000 });
    lobby.d3.push(Date.now() - t0);
    t0 = Date.now();
    await page.goto(S24, { waitUntil: 'commit' });
    await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('radiogroup', { name: 'Nhóm' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button').first()).toBeVisible({ timeout: 15_000 });
    store.content.push(Date.now() - t0);
    await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 15_000 });
    store.d3.push(Date.now() - t0);
  }
  const r = { lobby: { content: p95(lobby.content), d3: p95(lobby.d3) }, store: { content: p95(store.content), d3: p95(store.d3) } };
  console.log('p95', JSON.stringify(r), 'raw', JSON.stringify({ lobby, store }));
  expect(r.lobby.content).toBeLessThanOrEqual(2000);
  expect(r.store.content).toBeLessThanOrEqual(2000);
  expect(r.lobby.d3).toBeLessThanOrEqual(3000);
  expect(r.store.d3).toBeLessThanOrEqual(3000);
});
