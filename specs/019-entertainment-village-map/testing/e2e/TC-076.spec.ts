/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, expectError3d, newHv, openMap } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-13.4] TC-076 "Về nhân vật" next to the zoom buttons in 3D, absent on the 3D error screen', async ({ browser }) => {
  test.setTimeout(120000);
  const a = await newHv(browser, { viewport: PHONE });
  await openMap(a.page);
  const re = (await a.page.getByRole('button', { name: 'Về nhân vật' }).boundingBox())!;
  const zo = (await a.page.getByRole('button', { name: 'Thu nhỏ' }).boundingBox())!;
  const zi = (await a.page.getByRole('button', { name: 'Phóng to' }).boundingBox())!;
  expect(Math.abs(re.x - zo.x)).toBeLessThan(4);
  expect(Math.abs(re.x - zi.x)).toBeLessThan(4);
  expect(Math.abs(re.y - (zo.y + zo.height))).toBeLessThan(30);
  const b = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await b.page.goto('/giai-tri');
  await expectError3d(b.page);
  for (const name of ['Về nhân vật', 'Phóng to', 'Thu nhỏ', 'Chỉ đường']) await expect(b.page.getByRole('button', { name, exact: true }), name).toHaveCount(0);
});
