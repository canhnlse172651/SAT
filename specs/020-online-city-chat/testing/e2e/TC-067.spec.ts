import { expect, test } from '@playwright/test';
import { api, city, closeOpened, evidence, openCity, sayChannel } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-10.4] TC-067 no GV screen (sidebar items, T11, T15) nor S09 / S12 shows who is online, where, messages, invitations or blocks', async ({ browser }) => {
  test.setTimeout(240_000);
  const { g, hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await sayChannel(b!.page, 'Bí mật kênh chung QA');
  await api(a!.page, 'POST', '/api/city/blocks', { userId: b!.id });
  const forbidden = [/Bí mật kênh chung QA/, /Đang online/, /Kênh chung/, /Danh sách chặn/, /muốn trò chuyện/, /Người chơi online/, /Trò chuyện với/];
  const look = async (page: import('@playwright/test').Page, path: string) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(800);
    const text = await page.locator('body').innerText();
    for (const f of forbidden) expect(text, `${path} shows ${f}`).not.toMatch(f);
  };
  // every sidebar item of the GV
  await g.page.goto('/gv');
  // the shell is a lazy route: wait for the sidebar before reading its links
  await g.page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link').first().waitFor();
  const links = await g.page.locator('nav a[href^="/gv"]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('href')!))]);
  console.log('TC-067 sidebar', links.join(' '));
  expect(links.length).toBeGreaterThan(5);
  for (const l of [...links, '/gv/hoc-vien', `/gv/hoc-vien/${a!.id}`, `/gv/hoc-vien/${b!.id}`]) await look(g.page, l);
  await evidence(g.page, 'TC-067', 1);
  // S09 / S12 seen by an HV
  await a!.page.goto('about:blank');
  for (const l of ['/hv/xep-hang', `/hv/hoc-vien/${b!.id}`]) await look(a!.page, l);
});
