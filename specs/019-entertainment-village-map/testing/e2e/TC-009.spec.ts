import { expect, test } from '@playwright/test';
import { HD, PHONE, QUIZ, closeOpened, gv, newHv, openMap, setBalance } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-2.5] TC-009 S26 / S27 show only the HV’s own data; nothing reaches the GV', async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await newHv(browser, { viewport: PHONE });
  const b = await newHv(browser, { viewport: PHONE });
  await setBalance(a.page, 500);
  await setBalance(b.page, 70);
  // 1. A opens S26 and S27, every API answer recorded
  const bodies: string[] = [];
  a.page.on('response', async (r) => {
    if (!r.url().includes('/api/')) return;
    bodies.push(await r.text().catch(() => ''));
  });
  await openMap(a.page, 'none');
  await expect(a.page.locator('.village-bar__balance')).toHaveText('500 xu');
  await a.page.goto(QUIZ);
  await expect(a.page.getByText('500 xu')).toBeVisible();
  await a.page.waitForLoadState('networkidle');
  expect(bodies.length).toBeGreaterThan(0);
  for (const body of bodies) {
    expect(body).not.toContain(b.id);
    expect(body).not.toContain(b.name);
  }
  // 2. B sees only its own balance
  await openMap(b.page, 'none');
  await expect(b.page.locator('.village-bar__balance')).toHaveText('70 xu');
  await expect(b.page.getByText('500 xu')).toHaveCount(0);
  // 3. the GV's screens and A's S09 / S12 never mention S26 / S27 data
  const g = await gv(browser, { viewport: HD });
  for (const path of ['/gv', '/gv/hoc-vien']) {
    await g.page.goto(path);
    await g.page.waitForLoadState('networkidle');
    await expect(g.page.getByText('Giải trí')).toHaveCount(0);
    await expect(g.page.getByText(/\b(500|70) xu\b/)).toHaveCount(0);
  }
  for (const path of ['/hv/xep-hang', `/hv/hoc-vien/${b.id}`]) {
    await a.page.goto(path);
    await a.page.waitForLoadState('networkidle');
    await expect(a.page.getByRole('main').getByText(/xu\b|Giải trí/)).toHaveCount(0);
  }
});
