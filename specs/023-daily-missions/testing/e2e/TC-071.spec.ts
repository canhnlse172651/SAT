import { expect, test } from '@playwright/test';
import { api, claim, closeOpened, evidence, gvPage, newHv, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-14.2] TC-071 the GV sees no word / number of missions and has no mission setting on T01, T04, T11, T15, T23 – T28', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv = await newHv(browser);
  await preset(hv.page, ['topic@benh-vien', 'temple', 'quiz-1'], [3, 2, 1]);
  for (const s of ['easy', 'medium', 'hard', 'bonus']) expect((await claim(hv.page, s)).status).toBe(200);
  const { page } = await gvPage(browser);
  const classes = await api(page, 'GET', '/api/classes');
  const classId = (classes.items ?? classes)[0]?.id;
  const paths: [string, string][] = [
    ['T01', '/gv'],
    ...(classId ? ([['T04', `/gv/lop-hoc/${classId}`]] as [string, string][]) : []),
    ['T11', '/gv/hoc-vien'],
    ['T15', `/gv/hoc-vien/${hv.id}`],
    ['T23', '/gv/kho-tu-hoc'],
    ['T24', '/gv/kho-tu-hoc/tu-vung'],
    ['T25', '/gv/kho-tu-hoc/nghe-hoi-thoai'],
    ['T26', '/gv/kho-tu-hoc/de-thi-thu'],
    ['T27', '/gv/kho-tu-hoc/chu-han'],
    ['T28', '/gv/kho-tu-hoc/gia-cua-hang'],
  ];
  const bodies: string[] = [];
  page.on('response', async (r) => {
    if (r.url().includes('/api/')) bodies.push(`${r.url()} ${await r.text().catch(() => '')}`);
  });
  for (const [id, path] of paths) {
    await page.goto(path);
    await page.waitForTimeout(2000);
    const text = await page.locator('body').innerText();
    expect(text, id).not.toMatch(/nhiệm vụ|Hoàn thành chủ đề|Thưởng hoàn thành|Nhận thưởng/i);
    await evidence(page, 'TC-071', id);
  }
  const leaks = bodies.filter((b) => /missions|"mission"|missionBonus|topic@/.test(b));
  console.log('pages', paths.map((p) => p[0]).join(','), 'responses', bodies.length, 'leaks', leaks.map((l) => l.slice(0, 160)));
  expect(leaks).toEqual([]);
});
