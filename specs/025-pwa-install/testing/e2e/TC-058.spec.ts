import { expect, test } from '@playwright/test';
import { otherGvPage } from '../../../005-exercises/testing/e2e/helpers';
import { openCity, sayChannel } from '../../../020-online-city-chat/testing/e2e/helpers';
import { DESKTOP, S02, S05, T04, cacheContents, classWithSet, closeOpened, gvPage, hvPage, standaloneScript, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:NFR-3] TC-058 1 GV + 2 HV in 2 workspaces through the screens: the caches hold 0 data answers, 0 names / emails / xu / messages', async ({ browser }) => {
  test.setTimeout(180_000);
  const g = await gvPage(browser, { viewport: DESKTOP, installed: true });
  const data = await classWithSet(g.page);
  const students = (await (await g.page.request.get('/api/students')).json()).items as { id: string; email: string; displayName: string }[];
  const secrets = ['Cô Lan', 'lan@sat.dev', 'Workspace của Cô Lan', ...students.flatMap((s) => [s.email, s.displayName])];
  // GV A: T01, T02, T04, T11
  for (const p of ['/gv', '/gv/lop-hoc', T04(data.cls), '/gv/hoc-vien']) {
    await g.page.goto(p);
    await g.page.waitForTimeout(800);
  }
  await waitSw(g.page);
  // HV 1 (workspace A): S01, S02, S05, S09, S10, S26 (Kênh chung message)
  const h1 = await hvPage(browser, { installed: true }, data.students[0]);
  for (const p of ['/hv', S02(data.cls), S05(data.cls, data.sets[0]!), '/hv/xep-hang', '/hv/ho-so']) {
    await h1.page.goto(p);
    await h1.page.waitForTimeout(800);
  }
  const msg = `QA tin nhắn bí mật ${Date.now()}`;
  await openCity(h1.page);
  await sayChannel(h1.page, msg);
  await expect(h1.page.getByText(msg).first()).toBeVisible();
  await waitSw(h1.page);
  // GV B + its HV (workspace B)
  const gb = await otherGvPage(browser);
  await gb.ctx.addInitScript(standaloneScript);
  await gb.page.goto('/gv');
  await gb.page.goto('/gv/hoc-vien');
  await gb.page.waitForTimeout(800);
  await waitSw(gb.page);
  secrets.push(gb.email);
  // 1. Liệt kê bộ nhớ đệm, tìm tên / email / số xu / nội dung tin nhắn
  for (const [who, page] of [['GV A', g.page], ['HV 1', h1.page], ['GV B', gb.page]] as const) {
    const c = await cacheContents(page);
    const urls = Object.values(c.entries).flat();
    console.log('TC-058', who, c.bytes, JSON.stringify(c.entries));
    expect(urls.filter((u) => u.includes('/api/')), `${who}: data answers`).toEqual([]);
    for (const u of urls) expect(new URL(u).pathname, who).toMatch(/^\/(offline\.(html|css|js)|icons\/[\w-]+\.png)$/);
    for (const s of [...secrets, msg]) expect(c.text.includes(s), `${who}: "${s}" in the caches`).toBe(false);
    expect(c.text).not.toMatch(/\bxu\b/);
  }
  await gb.ctx.close();
});
