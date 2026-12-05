/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, gvPage, hvOf, newHv, newWorkspace, openMap3d, playStage, stagesViaApi, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-7] TC-080 responses carry no other HV progress, the GV gets A05, only Hanzi goes to the voice', async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await newHv(browser, { viewport: DESKTOP, voice: true });
  const gvB = await newWorkspace(browser);
  const b = await hvOf(browser, gvB.page, { viewport: DESKTOP });
  await stagesViaApi(b.page, 'khach-san', 2);
  await stagesViaApi(a.page, 'san-bay', 1);
  const other = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(other.page, 'di-lai', 3);
  const bodies: string[] = [];
  a.page.on('response', async (r) => {
    if (r.url().includes('/api/')) bodies.push(`${r.url()} ${await r.text().catch(() => '')}`);
  });
  await openMap3d(a.page);
  await a.page.goto(TOPIC('khach-san'));
  await waitPhase(a.page, ['await']);
  await playStage(a.page);
  const spokenKs = (await a.page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel').map((x: any) => x.text);
  await a.page.goto('/giai-tri/nha-hang');
  await waitPhase(a.page, ['await']);
  await a.page.waitForTimeout(1000);
  const all = bodies.join('\n');
  expect(all).not.toContain(b.id);
  expect(all).not.toContain(other.id);
  // A's own Đi lại & hỏi đường is 0 (the other HV has 3): no "today":3 for di-lai in A's answers
  const stories = bodies.filter((x) => x.includes('/api/conversation/stories')).pop() ?? '';
  console.log('[TC-080] stories', stories.slice(0, 600));
  expect(stories).not.toMatch(/"di-lai"[^}]*"today":3/);
  // only Hanzi to the voice
  const spoken: string[] = spokenKs;
  console.log('[TC-080] spoken', spoken);
  expect(spoken.length).toBeGreaterThan(0);
  for (const t of spoken) expect(t, 'Hanzi only').toMatch(/^[　-〿一-鿿＀-￯0-9…—·、，。！？：；“”‘’（）\s]+$/);
  // the GV: A05
  const gv = await gvPage(browser);
  for (const p of ['/giai-tri/giao-tiep/khach-san', '/giai-tri/giao-tiep/khach-san/1', '/giai-tri/nha-hang']) {
    await gv.page.goto(p);
    await expect(gv.page.getByText('Không tìm thấy nội dung bạn yêu cầu.'), p).toBeVisible();
  }
});
