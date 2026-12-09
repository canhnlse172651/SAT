import { expect, test } from '@playwright/test';
import { NOT_FOUND, S12, api, closeAll, curriculum, evidence, hvPage, newClass, newGv, setStart, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-10.1] [011:AC-10.2] [011:AC-10.3] [011:NFR-5] TC-031 S12 refused (one identical A05) without a common class in progress; allowed once the class has started', async ({ browser }) => {
  test.setTimeout(300_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const hv3 = await student(gv.page, 'Học viên Ba');
  const gone = await student(gv.page, 'Học viên Đã Xóa');
  const pending = await student(gv.page, 'Học viên Chưa Kích Hoạt', { activate: false });
  const cur = await curriculum(gv.page, [1]);
  const k03 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-031 HSK2-K03', 5);
  await newClass(gv.page, cur.id, [hv1.id, gone.id, pending.id], 'TC-031 HSK1-K12', -1);
  await newClass(gv.page, cur.id, [hv3.id], 'TC-031 Lớp khác', -1);
  await api(gv.page, 'DELETE', `/api/students/${gone.id}`, undefined, 204);
  const gvB = await newGv(browser);
  const other = await student(gvB.page, 'Học viên Workspace B');
  const curB = await curriculum(gvB.page, [1]);
  await newClass(gvB.page, curB.id, [other.id], 'TC-031 Lớp B', -1);

  const { page } = await hvPage(browser, hv1.id);
  const bodies: string[] = [];
  page.on('response', async (r) => {
    if (/\/api\/students\/[^/]+\/profile/.test(r.url())) bodies.push(`${r.status()} ${await r.text().catch(() => '')}`);
  });
  const cases: [string, string, string | null][] = [
    ['hv2 (only the upcoming K03 in common)', hv2.id, 'Học viên Hai'],
    ['hv3 (no common class)', hv3.id, 'Học viên Ba'],
    ['HV of another workspace', other.id, 'Học viên Workspace B'],
    ['deleted HV', gone.id, 'Học viên Đã Xóa'],
    ['HV not activated', pending.id, 'Học viên Chưa Kích Hoạt'],
    ['id that does not exist', 'aaaaaaaaaaaaaaaaaaaaaaaa', null],
    ['malformed id', 'khong-phai-id', null],
  ];
  const seen: string[] = [];
  let k = 0;
  // 1. hv1 opens each S12 by its address
  for (const [what, id, name] of cases) {
    bodies.length = 0;
    await page.goto(S12(id));
    await expect(page.getByText(NOT_FOUND, { exact: true }), what).toBeVisible();
    await page.waitForTimeout(300);
    const main = (await page.locator('main').innerText()).replace(/\s+/g, ' ').trim();
    seen.push(main);
    if (name) {
      expect(main, `${what}: nothing of that person`).not.toContain(name);
      for (const b of bodies) expect(b, `${what}: no data in the response`).not.toContain(name);
    }
    for (const b of bodies) expect(b, `${what}: 404`).toMatch(/^404 /);
    console.log(`[TC-031] ${what}: ${bodies.map((b) => b.slice(0, 60)).join(' | ')}`);
    await evidence(page, 'TC-031', ++k);
  }
  expect(new Set(seen).size, 'the same A05 for every case').toBe(1);
  // 2. K03 starts today → S12 of hv2 shows
  await setStart(gv.page, k03.id, 0);
  await page.goto(S12(hv2.id));
  await expect(page.locator('[data-screen="S12"]').getByRole('heading', { level: 1 })).toHaveText('Học viên Hai');
  await expect(page.locator('[data-screen="S12"] li.pf-class')).toContainText('TC-031 HSK2-K03');
  await evidence(page, 'TC-031', 'k03-started');
});
