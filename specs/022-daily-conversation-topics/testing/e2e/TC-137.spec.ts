/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, TOPIC, api, closeOpened, evidence, gvPage, newHv, openMap3d, seedHv, stagesViaApi, waitPhase } from './helpers';

test.afterEach(closeOpened);

function record(page: Page) {
  const bodies: { url: string; body: string }[] = [];
  page.on('response', async (r) => {
    if (!r.url().includes('/api/')) return;
    const body = await r.text().catch(() => '');
    bodies.push({ url: r.url(), body });
  });
  return bodies;
}

test('[022:AC-12.1] TC-137 hv1 story progress reaches no response of the GV or another HV; only hv1 sees "Hôm nay 2/5"', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await seedHv(browser, 1, { viewport: DESKTOP });
  const me = await api(hv1.page, 'GET', '/api/session');
  const hv1Id = me.user.id as string;
  const runId = await stagesViaApi(hv1.page, 'khach-san', 2);
  // GV: every screen of AC-12.1 (dashboard, classes, students, the student, S31 / progress links)
  const gv = await gvPage(browser);
  const gvBodies = record(gv.page);
  for (const p of ['/gv', '/gv/lop-hoc', '/gv/hoc-vien', `/gv/hoc-vien/${hv1Id}`, '/gv/kho-tu-hoc', TOPIC('khach-san'), '/giai-tri']) {
    await gv.page.goto(p);
    await gv.page.waitForLoadState('networkidle').catch(() => undefined);
  }
  for (const p of ['/api/conversation/stories', '/api/conversation/story?topic=khach-san', `/api/students/${hv1Id}`, '/api/students', '/api/dashboard'])
    gvBodies.push({ url: p, body: JSON.stringify((await gv.page.request.get(p)).status() === 200 ? await (await gv.page.request.get(p)).json() : {}) });
  await evidence(gv.page, 'TC-137', 1);
  // another HV: S26, S31 Khách sạn, the APIs
  const hv2 = await newHv(browser, { viewport: DESKTOP });
  const hvBodies = record(hv2.page);
  await openMap3d(hv2.page);
  await expect(hv2.page.locator('.village-label[data-item="conv2"] .village-label__count')).toHaveText('Hôm nay 0/5');
  await hv2.page.goto(TOPIC('khach-san'));
  await waitPhase(hv2.page, ['await']);
  await expect(hv2.page.getByText(/Tiếp tục từ chặng/)).toHaveCount(0);
  await evidence(hv2.page, 'TC-137', 2);
  const all = [...gvBodies, ...hvBodies];
  console.log('[TC-137] responses', all.length, [...new Set(all.map((b) => new URL(b.url, 'http://x').pathname))].join(' '));
  for (const b of all) {
    expect(b.body.includes(runId), `${b.url} contains hv1 run`).toBe(false);
    expect(/Hôm nay 2\/5/.test(b.body), `${b.url} contains hv1 label`).toBe(false);
  }
  // hv1 sees "Hôm nay 2/5"
  await openMap3d(hv1.page);
  await expect(hv1.page.locator('.village-label[data-item="conv2"] .village-label__count')).toHaveText('Hôm nay 2/5');
  await evidence(hv1.page, 'TC-137', 3);
});
