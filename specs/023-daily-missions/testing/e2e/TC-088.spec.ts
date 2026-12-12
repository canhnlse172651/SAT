import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, claim, closeOpened, gvPage, hvOf, newHv, newWorkspace, openMap, preset } from './helpers';

test.afterEach(closeOpened);

function record(page: Page, into: string[]) {
  page.on('response', async (r) => {
    if (r.url().includes('/api/')) into.push(`${r.url()} ${await r.text().catch(() => '')}`);
  });
}

test('[023:NFR-9] TC-088 no response to HV B (same workspace), an HV of workspace B or the GV carries a field of HV A\'s missions', async ({ browser }) => {
  test.setTimeout(300_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  await preset(a.page, ['topic@benh-vien', 'temple-pray', 'quiz-1'], [3, 1, 1]);
  for (const s of ['easy', 'medium', 'hard', 'bonus']) expect((await claim(a.page, s)).status).toBe(200);
  await openMap(a.page);
  const marks = /"topic@benh-vien"|"temple-pray"|missionBonus|"slot":"(easy|medium|hard)"|"panelSeen"|"boxSeen"/;
  // HV B of the same workspace
  const b = await newHv(browser, { viewport: DESKTOP });
  await preset(b.page, ['topic@san-bay', 'lucky', 'run-1']);
  const seenB: string[] = [];
  record(b.page, seenB);
  for (const p of ['/hv/xep-hang', '/hv/ho-so', `/hv/hoc-vien/${a.id}`, '/tu-hoc/tro-choi/luot-choi', '/tu-hoc/cua-hang', '/tu-hoc/tro-choi/ai-la-trieu-phu', '/giai-tri/chay-cung-chibi', '/giai-tri/so-may-man', '/giai-tri/nha-hang', '/giai-tri/chua']) {
    await b.page.goto(p);
    await b.page.waitForTimeout(2000);
  }
  await openMap(b.page);
  await b.page.waitForTimeout(2000);
  // an HV and the GV of workspace B
  const gvB = await newWorkspace(browser);
  const hb = await hvOf(browser, gvB.page);
  const seenOther: string[] = [];
  record(hb.page, seenOther);
  await hb.page.goto('/giai-tri');
  await hb.page.waitForTimeout(3000);
  // the GV of A's workspace on T* incl. T29
  const gv = await gvPage(browser);
  const seenGv: string[] = [];
  record(gv.page, seenGv);
  for (const p of ['/gv', '/gv/hoc-vien', `/gv/hoc-vien/${a.id}`, '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/gia-cua-hang', '/gv/kho-tu-hoc/loi-cau-nguyen']) {
    await gv.page.goto(p);
    await gv.page.waitForTimeout(2000);
  }
  const leak = (xs: string[], own: boolean) => xs.filter((x) => marks.test(x.slice(x.indexOf(" "))) && !(own && x.includes('/api/missions/')));
  const lb = leak(seenB, true).filter((x) => /"topic@benh-vien"|"temple-pray"/.test(x));
  const lo = leak(seenOther, true).filter((x) => /"topic@benh-vien"|"temple-pray"/.test(x));
  const lg = leak(seenGv, false);
  console.log(`B ${seenB.length} responses, other ws ${seenOther.length}, GV ${seenGv.length}; leaks`, [...lb, ...lo, ...lg].map((x) => x.slice(0, 200)));
  expect([...lb, ...lo, ...lg]).toEqual([]);
});
