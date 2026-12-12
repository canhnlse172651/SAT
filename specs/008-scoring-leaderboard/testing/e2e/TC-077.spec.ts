import { expect, test } from '@playwright/test';
import { boardRows, closeOpened, evidence, gvPage, openS09, pin, tc029Data } from './helpers';

// A browser without WebGL (the device cannot show the 3D stage).
test.use({ launchOptions: { args: ['--disable-webgl', '--disable-3d-apis'] } });
test.afterEach(closeOpened);

test('[008:AC-7.13] TC-077 without WebGL: no stage, no figures, the full list and the profile links', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page: gv } = await gvPage(browser);
  const d = await tc029Data(browser, gv);
  const hv = d.pages.Dũng;
  expect(await hv.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') ?? c.getContext('webgl')); })).toBe(false);

  // 1. S09 of class A.
  await openS09(hv);
  await expect(pin(hv)).toBeVisible();
  await hv.waitForTimeout(1000);
  // No stage, no figure, no bubble.
  await expect(hv.locator('.rk-scene')).toHaveCount(0);
  await expect(hv.locator('canvas')).toHaveCount(0);
  await expect(hv.locator('.rk-bubble')).toHaveCount(0);
  await expect(hv.getByRole('button', { name: /hoạt ảnh/ })).toHaveCount(0);
  // The list of the first 10 ranks (three 2D podium cards + rank 4) as AC-7.1 – AC-7.4.
  expect(await boardRows(hv)).toEqual([
    { name: 'Nguyễn Văn An', rank: '1', score: '27,0' },
    { name: 'Trần Thị Bình', rank: '2', score: '24,0' },
    { name: 'Phạm Thu Chi', rank: '2', score: '24,0' },
    { name: 'Lê Văn Dũng', rank: '4', score: '21,0' },
  ]);
  await expect(hv.locator('.rk-pod--1')).toContainText('Vàng');
  await expect(hv.locator('.rk-pod--2')).toContainText('Bạc');
  await expect(hv.locator('.rk-pod--3')).toContainText('Bạc');
  await expect(pin(hv)).toContainText('Hạng 4/4');
  await expect(pin(hv)).toContainText('21,0');
  await evidence(hv, 'TC-077', 1);
  // The ways into S12 / S10 (AC-7.6).
  await hv.locator('.rk-pod--1').click();
  await expect(hv).toHaveURL(new RegExp(`/hv/hoc-vien/${d.An}$`));
  await hv.goBack();
  await hv.locator('.rk-lrow--me').click();
  await expect(hv).toHaveURL(/\/hv\/ho-so$/);
  await hv.goBack();
  await pin(hv).click();
  await expect(hv).toHaveURL(/\/hv\/ho-so$/);
});
