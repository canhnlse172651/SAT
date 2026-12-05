/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, openMap, openMap3d, playAll, stagesViaApi, waitPhase } from './helpers';

test.afterEach(closeOpened);

/** The NFR-10 events the page sends (the API logs each as `conversation.<type>` with these fields only — conversation.service `event`). */
function watchEvents(page: Page) {
  const ev: { body: any; status: number }[] = [];
  page.on('response', async (r) => {
    if (!r.url().endsWith('/api/conversation/events') || r.request().method() !== 'POST') return;
    ev.push({ body: JSON.parse(r.request().postData() ?? '{}'), status: r.status() });
  });
  return ev;
}

test('[022:NFR-10] TC-173 every opening of S31 "Sân bay" / "Ga tàu" sends one storyOpen with the topic, source, mode, view — no name, email or dialogue', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const ev = watchEvents(page);
  const opens = () => ev.filter((e) => e.body.type === 'storyOpen');
  const expectOpen = async (situationId: string, source: string | undefined, tag: string) => {
    await expect.poll(() => opens().length, { timeout: 15_000 }).toBeGreaterThan(0);
    await page.waitForTimeout(500);
    const o = opens();
    console.log('[TC-173]', tag, JSON.stringify(o.map((x) => x.body)));
    expect.soft(o.length, `${tag}: one storyOpen`).toBe(1);
    expect(o[0]!.status).toBe(204);
    expect(o[0]!.body.situationId).toBe(situationId);
    if (source === 'link?') expect([undefined, 'link'], `${tag}: source`).toContain(o[0]!.body.source);
    else if (source !== 'any') expect(o[0]!.body.source ?? undefined, `${tag}: source`).toBe(source);
    expect(['new', 'resume']).toContain(o[0]!.body.mode);
    expect(['3d', '2d']).toContain(o[0]!.body.view);
    const keys = Object.keys(o[0]!.body);
    for (const k of keys) expect(['type', 'situationId', 'source', 'mode', 'view', 'stage', 'platform'], `${tag}: field ${k}`).toContain(k);
    expect(JSON.stringify(o[0]!.body)).not.toMatch(/@|[一-鿿]|HV QA/);
    ev.length = 0;
  };
  // building taps
  await openMap3d(page);
  for (const [id, sid, path] of [['airport', 'san-bay', TOPIC('san-bay')], ['station', 'ga-tau-san-bay', TOPIC('ga-tau-san-bay')]] as const) {
    ev.length = 0;
    const name = page.locator(`.village-label[data-item="${id}"]`);
    await name.focus();
    await page.waitForTimeout(600);
    await name.click();
    await expect(page).toHaveURL(new RegExp(`${path}$`), { timeout: 60_000 });
    await expectOpen(sid, id, `${id} building`);
    // the equivalent list (keyboard)
    await page.getByRole('button', { name: 'Quay lại' }).click();
    await expect.poll(async () => (await page.locator('[data-village]').getAttribute('data-village').catch(() => '')) ?? '').toContain('player');
    ev.length = 0;
    await page.locator(`.village-label[data-item="${id}"]`).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${path}$`), { timeout: 30_000 });
    await expectOpen(sid, 'list', `${id} list`);
    await page.getByRole('button', { name: 'Quay lại' }).click();
    await page.waitForTimeout(1500);
  }
  // direct links, the old 8.2 link
  for (const [p, sid, tag] of [[TOPIC('san-bay'), 'san-bay', 'link san-bay'], [TOPIC('ga-tau-san-bay'), 'ga-tau-san-bay', 'link ga-tau'], ['/giai-tri/giao-tiep/ga-tau-san-bay/2', 'ga-tau-san-bay', 'old link 8.2']] as const) {
    ev.length = 0;
    await page.goto(p);
    await waitPhase(page, ['await']);
    await expectOpen(sid, 'link?', tag);
  }
  // "Học lại" after the airport story
  await stagesViaApi(page, 'san-bay', 3);
  await page.goto(TOPIC('san-bay'));
  await waitPhase(page, ['await']);
  await playAll(page);
  ev.length = 0;
  const again = page.getByRole('button', { name: /Học lại/ });
  await expect(again).toBeVisible();
  await again.click();
  await waitPhase(page, ['await']);
  await expectOpen('san-bay', 'any', 'Học lại');
  await evidence(page, 'TC-173', 1);
  // 2D cards
  const d2 = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  const ev2 = watchEvents(d2.page);
  for (const [id, sid] of [['airport', 'san-bay'], ['station', 'ga-tau-san-bay']] as const) {
    ev2.length = 0;
    await openMap(d2.page);
    await d2.page.locator(`.village-card[data-item="${id}"]`).click();
    await waitPhase(d2.page, ['await']);
    await expect.poll(() => ev2.filter((e) => e.body.type === 'storyOpen').length, { timeout: 15_000 }).toBe(1);
    const o = ev2.find((e) => e.body.type === 'storyOpen')!;
    console.log('[TC-173] card', id, JSON.stringify(o.body));
    expect(o.body.situationId).toBe(sid);
    expect(o.body.source).toBe('card');
    expect(o.body.view).toBe('2d');
  }
});
