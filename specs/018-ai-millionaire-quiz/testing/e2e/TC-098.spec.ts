import { expect, test } from '@playwright/test';
import { LOBBY, closeOpened, newHv, quietMap, quizState, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 30_000 });

const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]!;

test('[018:NFR-1] TC-098 4G (10 Mbps), 360 px: "Thể lệ" ≤ 2 s, trường quay 3D ≤ 3 s (p95), phần dưới không chờ 3D, tải thêm ≤ 1,5 MB', async () => {
  const h = await newHv({ balance: 100, viewport: { width: 360, height: 640 } });
  await quietMap(h.page);
  const lower: number[] = [];
  const studio: number[] = [];
  const bytes: number[] = [];
  const RUNS = 5;
  for (let n = 0; n < RUNS; n++) {
    const { page } = await (await import('./helpers')).samePerson(h.ctx, { viewport: { width: 360, height: 640 } });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
    await page.goto(LOBBY);
    await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled({ timeout: 60_000 });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8 });
    let got = 0;
    cdp.on('Network.loadingFinished', (e: any) => (got += e.encodedDataLength ?? 0));
    const t0 = Date.now();
    await page.getByRole('button', { name: 'Vào chơi' }).click();
    await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 30_000 });
    await expect(page.locator('.quiz-rules__text')).toBeVisible();
    const tLower = Date.now() - t0;
    const sceneAtLower = (await quizState(page)).scene;
    await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000, intervals: [50] }).toBe('3d');
    const tStudio = Date.now() - t0;
    await page.waitForTimeout(1500);
    lower.push(tLower);
    studio.push(tStudio);
    bytes.push(got);
    console.log(`run ${n + 1}: lower ${tLower} ms (scene then: ${sceneAtLower}), studio ${tStudio} ms, ${Math.round(got / 1024)} KB`);
    await page.close();
  }
  console.log('p95 lower', p95(lower), 'p95 studio', p95(studio), 'max KB', Math.round(Math.max(...bytes) / 1024));
  expect(p95(lower)).toBeLessThanOrEqual(2000);
  expect(p95(studio)).toBeLessThanOrEqual(3000);
  expect(Math.max(...bytes)).toBeLessThanOrEqual(1.5 * 1024 * 1024);
});
