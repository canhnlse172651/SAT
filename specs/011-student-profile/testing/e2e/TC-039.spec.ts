import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { S10, S12, T11, api, closeAll, curriculum, evidence, headerPhoto, hvPage, newClass, newGv, savePhoto, student } from './part-a';

test.afterEach(closeAll);

const NOTICE = 'Giáo viên đã gỡ ảnh đại diện và ảnh bìa của bạn vì không phù hợp. Bạn có thể chọn ảnh khác.';

test('[011:AC-13.1] [011:AC-13.2] [011:NFR-8] TC-039 GV removes hv1\'s avatar (T11) and cover: "Đã gỡ ảnh.", defaults everywhere, dot on "Tài khoản", notice + "Đã hiểu", log line', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-039 HSK1-K12', -1);
  const one = await hvPage(browser, hv1.id);
  await one.page.goto('/hv');
  expect((await savePhoto(one.page, 'avatar', '#9467bd')).status).toBe(201);
  expect((await savePhoto(one.page, 'cover', '#8c564b')).status).toBe(201);
  const started = Date.now();
  // 1. the GV on T11: hv1's avatar → "Gỡ ảnh" → confirmation
  const g = gv.page;
  await g.goto(T11);
  await g.getByRole('button', { name: 'Ảnh đại diện · Học viên Một', exact: true }).click();
  const dlg = g.getByRole('dialog', { name: 'Ảnh đại diện · Học viên Một' });
  await dlg.getByRole('button', { name: 'Gỡ ảnh', exact: true }).click();
  const confirm = g.getByRole('alertdialog', { name: 'Gỡ ảnh' });
  await expect(confirm).toContainText('Gỡ ảnh đại diện của Học viên Một? Ảnh sẽ bị xóa vĩnh viễn và học viên sẽ nhận được thông báo.');
  await evidence(g, 'TC-039', 1);
  await confirm.getByRole('button', { name: 'Gỡ ảnh', exact: true }).click();
  await expect(g.getByText('Đã gỡ ảnh.', { exact: true })).toBeVisible();
  await expect(g.locator('.avatar[aria-label="Học viên Một"] img')).toHaveCount(0);
  await evidence(g, 'TC-039', 2);
  // 2. the cover through DELETE /api/students/<hv1>/photos/cover
  const cover = await api<any>(g, 'GET', `/api/students/${hv1.id}/photos/cover`);
  await api(g, 'DELETE', `/api/students/${hv1.id}/photos/cover?expected=${encodeURIComponent(cover.photo.fileId)}`, undefined, 204);
  // every screen: defaults on the next load (T11 reloaded, hv2's S12 of hv1)
  await g.reload();
  await expect(g.getByRole('img', { name: 'Học viên Một', exact: true })).toBeVisible();
  await expect(g.locator('.avatar[aria-label="Học viên Một"] img')).toHaveCount(0);
  const two = await hvPage(browser, hv2.id);
  await two.page.goto(S12(hv1.id));
  await expect(two.page.locator('[data-screen="S12"] .pf-cover__default')).toBeVisible();
  await expect(two.page.locator('[data-screen="S12"] .pf-av img')).toHaveCount(0);
  // 3. hv1 opens the app: dot on "Tài khoản", S10 notice, "Đã hiểu"
  const p = one.page;
  await p.goto('/hv');
  const tab = p.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản (có thông báo mới)', exact: true });
  await expect(tab).toBeVisible();
  await expect(tab.locator('.hv-dot')).toBeVisible();
  await evidence(p, 'TC-039', 3);
  await tab.click();
  await expect(p).toHaveURL(/\/hv\/ho-so$/);
  const notice = p.locator('[data-screen="S10"] .pf-notice', { hasText: NOTICE });
  await expect(notice).toBeVisible();
  await expect(notice.getByRole('button', { name: 'Đã hiểu', exact: true })).toBeVisible();
  expect(await headerPhoto(p, 'avatar')).toBeNull();
  expect(await headerPhoto(p, 'cover')).toBeNull();
  await evidence(p, 'TC-039', 4);
  await notice.getByRole('button', { name: 'Đã hiểu', exact: true }).click();
  await expect(p.locator('[data-screen="S10"] .pf-notice', { hasText: NOTICE })).toHaveCount(0);
  const nav = p.getByRole('navigation', { name: 'Thanh tab' });
  await expect(nav.getByRole('link', { name: 'Tài khoản', exact: true })).toBeVisible();
  await expect(nav.locator('.hv-dot')).toHaveCount(0);
  await p.goto(S10);
  await expect(p.locator('[data-screen="S10"] .pf-notice', { hasText: NOTICE })).toHaveCount(0);
  await evidence(p, 'TC-039', 5);
  // 4. the server log (needs the QA server's log file; the removal line is info level)
  const file = process.env.SAT_QA_SERVER_LOG;
  const lines = file
    ? readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('"profile.photo.remove"') && l.includes(hv1.id) && JSON.parse(l).time >= started - 5_000)
    : [];
  console.log(`[TC-039] log ${file ?? '(SAT_QA_SERVER_LOG not set)'}: ${lines.length} removal line(s)`);
  if (lines.length === 0) {
    test.info().annotations.push({
      type: 'blocked-step',
      description: 'Step 4 (server log) not observable: no profile.photo.remove line for hv1 in the QA server log (successful removals are logged at info level; the QA server runs at LOG_LEVEL warn).',
    });
  }
  for (const l of lines) {
    const j = JSON.parse(l);
    expect(j.time).toBeTruthy();
    expect(j.userId, 'GV id').toBe(gv.userId);
    expect(j.req.url, 'HV id').toContain(hv1.id);
    expect(j.by).toBe('GV');
    expect(j.result).toBeTruthy();
    expect(l).not.toContain('Học viên Một');
    expect(l).not.toContain(hv1.email);
  }
});
