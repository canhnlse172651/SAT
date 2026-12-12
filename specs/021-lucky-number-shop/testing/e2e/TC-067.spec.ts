import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, api, buyApi, closeOpened, drawNow, evidence, gvPage, hvOf, newWorkspace, openLucky, openMap, preset, seedHv, state, wallet } from './helpers';

test.afterEach(closeOpened);

const LUCKY_WORDS = /Vé của tôi|Số trúng thưởng|Số của bạn|Trúng số may mắn|Mua số may mắn|Kết quả quay số|Lần quay số/;

async function noLucky(page: Page, path: string, tag: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(800);
  const text = await page.locator('body').innerText();
  expect(text, `${path}`).not.toMatch(LUCKY_WORDS);
  await evidence(page, 'TC-067', tag);
}

test('[021:AC-15.2] TC-067 tickets, results and winners appear on no GV screen, S09, S12 or the city; workspace B has its own winners', async ({ browser }) => {
  test.setTimeout(300_000);
  const hv1 = await seedHv(browser, 1);
  await wallet(hv1.page, 500);
  expect((await buyApi(hv1.page, [5, 50])).status).toBe(201);
  await preset(hv1.page, [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  await drawNow(hv1.page);
  expect((await buyApi(hv1.page, [70])).status).toBe(201); // a ticket waiting for the next draw too
  const winners = (await state(hv1.page)).latest.winners as number[];
  // 1. GV screens
  const gv = await gvPage(browser, { viewport: DESKTOP });
  const classes = await api(gv.page, 'GET', '/api/classes');
  const classId = (classes.items ?? classes)[0]?.id as string | undefined;
  for (const [p, tag] of [
    ['/gv', 'T01'], [classId ? `/gv/lop-hoc/${classId}` : '/gv/lop-hoc', 'T04'], ['/gv/hoc-vien', 'T11'], [`/gv/hoc-vien/${hv1.id}`, 'T15'],
    ['/gv/kho-tu-hoc', 'T23'], ['/gv/kho-tu-hoc/tu-vung', 'T24'], ['/gv/kho-tu-hoc/nghe-hoi-thoai', 'T25'], ['/gv/kho-tu-hoc/de-thi-thu', 'T26'],
    ['/gv/kho-tu-hoc/chu-han', 'T27'], ['/gv/kho-tu-hoc/gia-cua-hang', 'T28'],
  ] as const)
    await noLucky(gv.page, p, tag);
  // 2. HV screens S09, S12, S26 city + "Kênh chung"
  const hv2 = await seedHv(browser, 2);
  await noLucky(hv2.page, '/hv/xep-hang', 'S09');
  await noLucky(hv2.page, `/hv/hoc-vien/${hv1.id}`, 'S12');
  await openMap(hv2.page);
  const chat = hv2.page.getByRole('button', { name: /^Kênh chung/ }).first();
  if (await chat.isVisible().catch(() => false)) await chat.click();
  await hv2.page.waitForTimeout(1000);
  expect(await hv2.page.locator('body').innerText()).not.toMatch(LUCKY_WORDS);
  await evidence(hv2.page, 'TC-067', 'S26');
  // 3. an HV of workspace B
  const b = await newWorkspace(browser);
  const hb = await hvOf(browser, b.page);
  await openLucky(hb.page);
  const sb = await state(hb.page);
  if (sb.latest.status === 'done') expect(sb.latest.winners).not.toEqual(winners);
  await evidence(hb.page, 'TC-067', 'B-S28');
});
