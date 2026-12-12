/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, seedHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.2] [022:NFR-10] TC-237 old S29 / S30 links open S31 (redirect event only for S30 / nha-hang), no old page chunk, one storyOpen per opening', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  const files: string[] = [];
  const events: any[] = [];
  page.on('request', (r) => {
    files.push(r.url());
    if (r.url().includes('/api/conversation/events') && r.method() === 'POST') events.push(r.postDataJSON());
  });
  const step = async (path: string, url: RegExp, title: string, tag: string) => {
    events.length = 0;
    await page.goto(path);
    await expect(page).toHaveURL(url, { timeout: 30_000 });
    await expect(page.locator('[data-screen="S31"]')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(title).first()).toBeVisible();
    await waitPhase(page, ['await', 'stage', 'finished', 'review'], 60_000);
    await page.waitForTimeout(1500);
    const evs = [...events];
    console.log(`[TC-237] ${tag}`, page.url(), JSON.stringify(evs));
    await evidence(page, 'TC-237', tag);
    return evs;
  };
  // 1. old S29 address: S31 Khách sạn at the same address, no redirect event
  const e1 = await step('/giai-tri/giao-tiep/khach-san', /\/giai-tri\/giao-tiep\/khach-san$/, 'Khách sạn · 酒店 jiǔdiàn', '1');
  expect(e1.filter((e) => e.type === 'redirect')).toHaveLength(0);
  const o1 = e1.filter((e) => e.type === 'storyOpen');
  expect(o1).toHaveLength(1);
  expect(o1[0].source).toBe('link');
  // 2. old S30 address: → /giai-tri/giao-tiep/khach-san, one redirect with situationId khach-san-2
  const e2 = await step('/giai-tri/giao-tiep/khach-san/2', /\/giai-tri\/giao-tiep\/khach-san$/, 'Khách sạn · 酒店 jiǔdiàn', '2');
  const r2 = e2.filter((e) => e.type === 'redirect');
  expect(r2).toHaveLength(1);
  expect(r2[0].situationId).toBe('khach-san-2');
  const o2 = e2.filter((e) => e.type === 'storyOpen');
  expect(o2).toHaveLength(1);
  expect(o2[0].source).toBe('link');
  // 3. old restaurant topic address: → /giai-tri/nha-hang, one redirect (nha-hang)
  const e3 = await step('/giai-tri/giao-tiep/nha-hang', /\/giai-tri\/nha-hang$/, 'Nhà hàng', '3');
  const r3 = e3.filter((e) => e.type === 'redirect');
  expect(r3).toHaveLength(1);
  expect(JSON.stringify(r3[0])).toContain('nha-hang');
  const o3 = e3.filter((e) => e.type === 'storyOpen');
  expect(o3).toHaveLength(1);
  expect(o3[0].source).toBe('link');
  // no file of the old S29 / S30 pages
  const old = files.filter((f) => /\/assets\/(TopicPage|ScenePage)[-.]/.test(f));
  console.log('[TC-237] old page files', JSON.stringify(old));
  expect(old).toHaveLength(0);
});
