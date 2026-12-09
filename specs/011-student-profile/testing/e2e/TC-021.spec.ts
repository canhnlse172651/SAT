import { expect, test } from '@playwright/test';
import { DAY, ORIGIN, S10, call, closeAll, cropper, ensureFixtures, evidence, hvPage, newGv, openSheet, photoBytes, pick, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-6.6] [011:NFR-5] TC-021 at most 20 photo saves in 24 h: the 21st refused (API and S10), allowed again 24 h later', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  await ensureFixtures(page);
  const bytes = await photoBytes(page, 'avatar');
  const post = () =>
    page.request.post('/api/me/profile/photos/avatar', { headers: { Origin: ORIGIN, 'Content-Type': 'application/octet-stream' }, data: bytes });
  // 1. 20 saves → 2xx
  const codes: number[] = [];
  for (let k = 0; k < 20; k++) codes.push((await post()).status());
  console.log(`[TC-021] 20 saves: ${codes.join(',')}`);
  for (const c of codes) expect(c, 'save accepted').toBeGreaterThanOrEqual(200), expect(c).toBeLessThan(300);
  // 2. the 21st is refused
  const r21 = await post();
  const body21 = await r21.text();
  console.log(`[TC-021] 21st: ${r21.status()} ${body21}`);
  expect(r21.status()).toBe(429);
  expect(body21).toContain('Bạn đã đổi ảnh quá nhiều lần. Vui lòng thử lại sau.');
  // 4. (before step 3) the 21st through S10
  await openSheet(page, 'avatar');
  await pick(page, 'cover-2400x1200.png');
  const dlg = cropper(page, 'avatar');
  await expect(dlg).toBeVisible({ timeout: 15_000 });
  await dlg.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(dlg.getByRole('alert')).toHaveText('Bạn đã đổi ảnh quá nhiều lần. Vui lòng thử lại sau.');
  await evidence(page, 'TC-021', 1);
  // 3. the server clock 24 h later → saving works again (the clock is set back right after)
  try {
    expect((await call(page, 'POST', '/api/dev/clock', { advanceMs: DAY + 60_000 })).status).toBeLessThan(300);
    const later = await post();
    console.log(`[TC-021] 24 h later: ${later.status()}`);
    expect(later.status()).toBeLessThan(300);
  } finally {
    await call(page, 'DELETE', '/api/dev/clock');
  }
});
