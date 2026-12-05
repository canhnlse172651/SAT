import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, openMap, openMap3d, seedHv } from './helpers';

test.afterEach(closeOpened);

const TOPICS = ['nha-hang', 'khach-san', 'sieu-thi-cho', 'tra-sua-ca-phe', 'di-lai', 'benh-vien', 'ngan-hang-buu-dien', 'ga-tau-san-bay', 'san-bay'];

/** Every `data-screen` seen from now on (checked every 30 ms in the page). */
async function watchScreens(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __screens: string[] };
    w.__screens = [];
    setInterval(() => {
      for (const e of Array.from(document.querySelectorAll('[data-screen]'))) {
        const s = e.getAttribute('data-screen') ?? '';
        if (!w.__screens.includes(s)) w.__screens.push(s);
      }
    }, 30);
  });
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as { __screens: string[] }).__screens ?? []);

test('[022:AC-3.1] TC-190 building, list item, 2D card and every old S29 / S30 link of the 9 topics: always S31, never S29 / S30', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await watchScreens(page);
  const bad: string[] = [];
  // old links
  for (const t of TOPICS) {
    const links = [`/giai-tri/giao-tiep/${t}`, ...(t === 'san-bay' ? [] : [1, 2, 3].map((k) => `/giai-tri/giao-tiep/${t}/${k}`))];
    for (const l of links) {
      await page.goto(l);
      await expect(page.locator('[data-screen="S31"]'), l).toBeVisible();
      await page.waitForTimeout(300);
      const s = await seen(page);
      if (s.some((x) => x === 'S29' || x === 'S30')) bad.push(`${l}: ${s.join(',')}`);
    }
  }
  // buildings (tap) and list items (keyboard)
  for (const [id, via] of [['conv1', 'tap'], ['conv3', 'tap'], ['airport', 'list'], ['station', 'list'], ['conv7', 'list']] as const) {
    await openMap3d(page);
    const el = page.locator(`.village-label[data-item="${id}"]`);
    await el.focus();
    await page.waitForTimeout(600);
    if (via === 'tap') await el.click();
    else await page.keyboard.press('Enter');
    await expect(page).not.toHaveURL(new RegExp(`${MAP}$`), { timeout: 60_000 });
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    const s = await seen(page);
    if (s.some((x) => x === 'S29' || x === 'S30')) bad.push(`${id} ${via}: ${s.join(',')}`);
  }
  await evidence(page, 'TC-190', 1);
  // 2D cards
  const d2 = await seedHv(browser, 2, { viewport: DESKTOP, noWebGL: true });
  await watchScreens(d2.page);
  for (const id of ['conv2', 'conv4', 'conv5', 'conv6', 'airport', 'station']) {
    await openMap(d2.page);
    await d2.page.locator(`.village-card[data-item="${id}"]`).click();
    await expect(d2.page.locator('[data-screen="S31"]')).toBeVisible();
    const s = await seen(d2.page);
    if (s.some((x) => x === 'S29' || x === 'S30')) bad.push(`${id} card: ${s.join(',')}`);
  }
  console.log('[TC-190]', JSON.stringify(bad));
  expect(bad).toEqual([]);
});
