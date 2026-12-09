// Owned items and xu are only on the HV's own /api/me/figure/items; classmates see items only as the S09 figure code; the GV nothing.
import { type Page, expect, test } from '@playwright/test';
import { api, call } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, newHv } from './helpers';
import { body, k12, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Every finding of owned items / xu / figure in a JSON body: keys itemIds, balance, figure(s); value 1250; "crown" / "hat:". */
function leaks(b: unknown, allowFigures = false): string[] {
  const out: string[] = [];
  const walk = (v: unknown, path: string) => {
    if (v === 1250) out.push(`${path} = 1250`);
    if (typeof v === 'string' && /crown|hat:/.test(v)) out.push(`${path} = ${v}`);
    if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        if (['itemIds', 'balance', 'owned', 'wallet', 'xu', 'coins'].includes(k)) out.push(`${path}.${k}`);
        if ((k === 'figure' || k === 'figures' || k === 'figureCode') && !allowFigures) out.push(`${path}.${k}`);
        walk(x, `${path}.${k}`);
      }
  };
  walk(b, '');
  return out;
}
/** JSON responses of /api/* while a page loads. */
async function screenResponses(page: Page, path: string) {
  const got: { url: string; body: unknown }[] = [];
  const on = async (r: import('@playwright/test').Response) => {
    if (!r.url().includes('/api/') || !(r.headers()['content-type'] ?? '').includes('json')) return;
    try {
      got.push({ url: r.url().replace(/^https?:\/\/[^/]+/, ''), body: await r.json() });
    } catch {
      /* no body */
    }
  };
  page.on('response', on);
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  page.off('response', on);
  return got;
}

test('[011:AC-18.5] [011:AC-18.1] [011:AC-18.2] [011:AC-16.24] TC-069 owned items and xu never leave the HV\'s own path', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await newHv(browser, { viewport: PHONE });
  const hv2 = await newHv(browser, { viewport: PHONE });
  const cls = await k12(browser, 'TC-069', [hv1.id, hv2.id]);
  await api(hv1.page, 'POST', '/api/dev/game/wallet', { balance: 1250, owned: ['hat:crown'] });
  await saveFigure(hv1.page, body('female', { hat: 'crown' }));
  // 1. hv1: GET /api/me/figure/items
  expect(await api(hv1.page, 'GET', '/api/me/figure/items')).toEqual({ itemIds: ['hat:crown'] });
  const found: Record<string, string[]> = {};
  const scan = (what: string, b: unknown, allowFigures = false) => {
    const l = leaks(b, allowFigures);
    if (l.length) found[what] = l;
  };
  // 2. hv2
  scan('hv2 GET /api/me/profile', await api(hv2.page, 'GET', '/api/me/profile'));
  scan(`hv2 GET /api/students/<hv1>/profile`, await api(hv2.page, 'GET', `/api/students/${hv1.id}/profile`));
  const ranking = await api<any>(hv2.page, 'GET', `/api/learn/ranking/${cls.id}`);
  scan('hv2 GET /api/learn/ranking/<K12>', ranking, true);
  expect(ranking.figures.crowd.some((c: any) => c.figure), 'S09: the classmate’s items only as the figure code').toBe(true);
  for (const r of await screenResponses(hv2.page, `/hv/lop/${cls.id}`)) scan(`hv2 S02 ${r.url}`, r.body);
  for (const r of await screenResponses(hv2.page, `/hv/hoc-vien/${hv1.id}`)) scan(`hv2 S12 ${r.url}`, r.body);
  // S02 "Thành viên" shows no figure
  await hv2.page.goto(`/hv/lop/${cls.id}`);
  await hv2.page.waitForLoadState('networkidle');
  await expect(hv2.page.locator('[data-figure], [data-figures]')).toHaveCount(0);
  // 3. GV
  scan('GV GET /api/students', await api(cls.gv, 'GET', '/api/students'));
  scan('GV GET /api/classes/<K12>', await api(cls.gv, 'GET', `/api/classes/${cls.id}`));
  for (const path of ['/gv/hoc-vien', `/gv/lop-hoc/${cls.id}`]) for (const r of await screenResponses(cls.gv, path)) scan(`GV ${path} ${r.url}`, r.body);
  for (const [m, p] of [['GET', '/api/me/figure'], ['PUT', '/api/me/figure'], ['DELETE', '/api/me/figure'], ['GET', '/api/me/figure/items']] as const) {
    const r = await call(cls.gv, m, p, m === 'PUT' ? body('male') : undefined);
    expect(r.status, `GV ${m} ${p}`).toBe(404);
    expect(r.body.error.code, `GV ${m} ${p}`).toBe('NOT_FOUND');
  }
  // 4. hv1 itself on S10 / S12
  scan('hv1 GET /api/me/profile', await api(hv1.page, 'GET', '/api/me/profile'));
  scan('hv1 GET /api/students/<hv1>/profile', (await call(hv1.page, 'GET', `/api/students/${hv1.id}/profile`)).body);
  console.log('[TC-069] findings', JSON.stringify(found, null, 1));
  expect(found, 'items / xu / figure only on /api/me/figure/items (and codes on S09)').toEqual({});
});
