import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, claim, closeOpened, evidence, gvPage, newHv, openMap, openPanel, preset, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-11.5] TC-057 no button / screen to exchange rewards, claim for another HV, transfer xu or claim an old day; old-day API → 409', async ({ browser }) => {
  test.setTimeout(180_000);
  const forbidden = /đổi thưởng|chuyển xu|tặng xu|nhận hộ|nhận cho|ngày hôm qua|nhận bù/i;
  const { page } = await seedHv(browser, 1, { viewport: PHONE });
  await openMap(page);
  await openPanel(page);
  const s26 = await page.locator('body').innerText();
  expect(s26).not.toMatch(forbidden);
  await evidence(page, 'TC-057', 'S26');
  await page.goto('/hv/ho-so');
  await page.waitForTimeout(2000);
  expect(await page.locator('body').innerText()).not.toMatch(forbidden);
  await evidence(page, 'TC-057', 'S10');
  const gv = await gvPage(browser, { viewport: DESKTOP });
  for (const p of ['/gv', '/gv/hoc-vien', '/gv/kho-tu-hoc']) {
    await gv.page.goto(p);
    await gv.page.waitForTimeout(1500);
    expect(await gv.page.locator('body').innerText(), p).not.toMatch(forbidden);
    expect(await gv.page.locator('body').innerText(), p).not.toMatch(/Nhiệm vụ hằng ngày/);
  }
  // the API refuses an old day
  const hv = await newHv(browser);
  const t = await preset(hv.page, ['topic@khach-san', 'temple', 'run-1'], [5, 2, 1]);
  const prev = new Date(Date.parse(`${t.day}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  const r = await claim(hv.page, 'easy', prev);
  expect(r.status).toBe(409);
  expect(r.body.error.code).toBe('MISSION_DAY_OVER');
});
