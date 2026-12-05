/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, MAP, NOT_FOUND_TEXT, PHONE, QUIZ, RUNNER, closeExtra, closeOpened, evidence, gv, hvOf, newHv, newWorkspace, openMap } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Collects the text of every /api JSON response of the page (the SSE stream excluded). */
function record(page: Page) {
  const bodies: string[] = [];
  page.on('response', async (r) => {
    const u = r.url();
    if (!u.includes('/api/') || u.includes('/api/city/stream')) return;
    try { bodies.push(`${u} ${await r.text()}`); } catch { /* body gone */ }
  });
  return bodies;
}

test('[019:NFR-7] TC-061 privacy: no field of another HV, the GV gets A05 and has no "Giải trí"', async ({ browser }) => {
  test.setTimeout(300000);
  const a = await newHv(browser, { viewport: PHONE });
  const ws = await newWorkspace(browser);
  const b = await hvOf(browser, ws.page, { viewport: PHONE });
  const ra = record(a.page);
  const rb = record(b.page);
  // 1. each HV opens S26 and both lobbies
  for (const h of [a, b]) {
    await openMap(h.page);
    await h.page.goto(RUNNER);
    await expect(h.page.getByRole('button', { name: 'Vào chơi' })).toBeVisible({ timeout: 30_000 });
    await h.page.goto(QUIZ);
    await expect(h.page.locator('.lobby__panel')).toBeVisible({ timeout: 30_000 });
    await h.page.waitForTimeout(1000);
  }
  console.log(`[TC-061] responses A ${ra.length}, B ${rb.length}`);
  expect(ra.length).toBeGreaterThan(5);
  for (const [mine, other, who] of [[ra, b, 'B'], [rb, a, 'A']] as const)
    for (const body of mine) {
      expect(body.includes(other.id), `HV ${who}'s id in ${body.slice(0, 80)}`).toBe(false);
      expect(body.includes(other.name), `HV ${who}'s name in ${body.slice(0, 80)}`).toBe(false);
    }
  for (const body of ra) expect(body.includes(ws.workspaceId), 'workspace B in A\'s answers').toBe(false);
  // 2. the GV
  const g = await gv(browser, { viewport: HD });
  for (const path of [MAP, QUIZ]) {
    await g.page.goto(path);
    await expect(g.page.getByText(NOT_FOUND_TEXT)).toBeVisible({ timeout: 15_000 });
    await expect(g.page.locator('[data-screen="S26"], [data-screen="S27"]')).toHaveCount(0);
  }
  await evidence(g.page, 'TC-061', 'gv-a05');
  await g.page.goto('/');
  await g.page.waitForLoadState('networkidle');
  const links = await g.page.locator('nav a[href]').evaluateAll((els) => [...new Set(els.map((e) => (e as HTMLAnchorElement).getAttribute('href')!))]);
  console.log('[TC-061] GV screens', links.join(' '));
  expect(links.length).toBeGreaterThan(3);
  for (const href of links) {
    await g.page.goto(href);
    await g.page.waitForLoadState('networkidle');
    await expect(g.page.getByText('Giải trí', { exact: true }), `GV ${href}`).toHaveCount(0);
    await expect(g.page.locator(`a[href="${MAP}"]`), `GV ${href}: no link to S26`).toHaveCount(0);
  }
});
