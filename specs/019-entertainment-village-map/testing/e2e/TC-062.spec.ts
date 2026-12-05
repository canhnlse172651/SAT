/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeExtra, closeOpened, evidence, newHv, openMap, setBalance, village, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:NFR-8] TC-062 a lost 3D context on S26 or a failing 3D figure on S27 falls back to 2D in ≤ 3 s, keeping balance and settings', async ({ browser }) => {
  test.setTimeout(240000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 1234);
  // precondition: the runner lobby set to "Chế độ đơn giản" + "HSK 1"
  await page.goto(RUNNER);
  await page.getByRole('radio', { name: 'Chế độ đơn giản' }).check();
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' });
  // 1. S26: the WebGL context is lost
  await openMap(page);
  await expect(page.getByText('1.234 xu').first()).toBeVisible();
  const t0 = Date.now();
  await page.evaluate(() => {
    const c = document.querySelector('.village canvas') as HTMLCanvasElement;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    gl.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await expect(page.locator('.village-card').first()).toBeVisible({ timeout: 3000 });
  console.log(`[TC-062] S26 2D after ${Date.now() - t0} ms, scene ${(await village(page)).scene}`);
  expect(Date.now() - t0).toBeLessThanOrEqual(3000);
  await expect(page.getByText('1.234 xu').first()).toBeVisible();
  await evidence(page, 'TC-062', 's26');
  // 2. S27: the 3D figure fails (its chunk cannot load)
  await page.route('**/assets/preview-scene-*.js', (r) => r.abort());
  const t1 = Date.now();
  await page.goto(RUNNER);
  await expect(page.locator('.lobby-figure2d')).toBeVisible({ timeout: 10_000 });
  const ms = Date.now() - t1;
  console.log(`[TC-062] S27 2D figure after ${ms} ms (incl. page load)`);
  expect(ms).toBeLessThanOrEqual(3000);
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản' })).toBeChecked();
  await expect(page.getByLabel('Cấp HSK')).toHaveValue('1');
  await expect(page.getByText('1.234 xu').first()).toBeVisible();
  await evidence(page, 'TC-062', 's27');
});
