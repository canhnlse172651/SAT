import { expect, test } from '@playwright/test';
import {
  CUSHIONS,
  HD,
  closeOpened,
  dismissMapBoxes,
  enterHall,
  evidence,
  newHv,
  offerBox,
  openOffering,
  openPrayer,
  openTemple,
  pixelDiff,
  prayerBox,
  prayerField,
  setBalance,
  sitOn,
  toScreen,
} from './helpers';

test.afterEach(closeOpened);

const SECRET = `Con cầu cho mẹ khỏe ${Date.now().toString(36)}`;

test('[024:AC-11.2] [024:AC-11.3] TC-074 Hai only sees Một bow once: no prayer, sending, xu or offering; no chat, invitation or bubble on S32', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  await setBalance(mot.page, 500);
  const hai = await newHv(browser, { viewport: HD });
  await openTemple(mot.page);
  await openTemple(hai.page);
  await enterHall(hai.page);
  await enterHall(mot.page);
  await sitOn(mot.page, 8);
  await sitOn(hai.page, 10);
  await hai.page.waitForTimeout(800);
  // what Hai's page receives / shows from now on
  const haiTexts: string[] = [];
  hai.page.on('response', async (r) => {
    if (!r.url().includes('/api/')) return;
    if (r.url().includes('/stream')) return;
    haiTexts.push(await r.text().catch(() => ''));
  });
  const q = await toScreen(hai.page, CUSHIONS[8]!, 0.6);
  const r = q.scale * 1.4;
  const clip = { x: q.x - r, y: q.y - r * 1.4, width: r * 2, height: r * 2.2 };
  const watchBow = async (tag: string) => {
    const rest = await hai.page.screenshot({ clip });
    let peak = 0;
    const t0 = Date.now();
    while (Date.now() - t0 < 3500) {
      const shot = await hai.page.screenshot({ clip });
      const d = (await pixelDiff(hai.page, rest, shot)).diff;
      if (d > peak) {
        peak = d;
        await evidence(hai.page, 'TC-074', `bow-${tag}`, clip);
      }
    }
    return peak;
  };
  const idle = await watchBow('idle');
  // 1. Một gửi lời cầu nguyện …
  await openPrayer(mot.page);
  await prayerField(mot.page).fill(SECRET);
  const bowPray = watchBow('pray');
  await prayerBox(mot.page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  const peakPray = await bowPray;
  // … và cúng dường 100 xu
  await openOffering(mot.page);
  await offerBox(mot.page).getByRole('button', { name: '100 xu', exact: true }).click();
  await offerBox(mot.page).getByRole('button', { name: 'Cúng dường 100 xu' }).click();
  const bowOffer = watchBow('offer');
  await mot.page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
  const peakOffer = await bowOffer;
  await expect(mot.page.locator('.temple-panel__message')).toHaveText('Bạn đã cúng dường 100 xu. Cảm ơn tấm lòng của bạn.');
  console.log('bow seen on Hai (changed px)', { idle, peakPray, peakOffer });
  // 2. Hai quan sát S32
  await hai.page.waitForTimeout(1000);
  await evidence(hai.page, 'TC-074', 'S32');
  const s32 = await hai.page.locator('body').innerText();
  expect(s32).not.toContain(SECRET);
  expect(s32).not.toMatch(/cúng dường 100|100 xu|đã gửi lời cầu nguyện|Đã gửi/i);
  expect(await hai.page.locator('.temple-panel__balance').innerText()).toBe('Số dư: 0 xu');
  for (const name of [/trò chuyện/i, /mời/i, /chat/i, /tin nhắn/i, /Kênh chung/i])
    await expect(hai.page.getByRole('button', { name })).toHaveCount(0);
  await expect(hai.page.getByRole('textbox')).toHaveCount(0);
  await expect(hai.page.locator('[class*="bubble"]')).toHaveCount(0);
  for (const t of haiTexts) {
    expect(t).not.toContain(SECRET);
    expect(t).not.toMatch(/offer|cúng/i);
  }
  // … and S26 "Kênh chung"
  await hai.page.getByRole('button', { name: 'Quay lại' }).click();
  await hai.page.waitForURL('**/giai-tri');
  await dismissMapBoxes(hai.page);
  await hai.page.getByRole('button', { name: /Kênh chung/ }).first().click();
  await hai.page.waitForTimeout(1500);
  await evidence(hai.page, 'TC-074', 'S26');
  const chat = await hai.page.locator('body').innerText();
  expect(chat).not.toContain(SECRET);
  expect(chat).not.toMatch(/cúng dường 100|đã cúng dường|đã gửi lời cầu nguyện/i);
  expect(chat).not.toContain(mot.name);
  for (const t of haiTexts) expect(t).not.toContain(SECRET);
  // Hai saw Một bow (one bow each time: the chibi moved, then rested)
  expect(idle, 'Một at rest (control)').toBeLessThan(200);
  expect(peakPray, 'Hai sees Một bow after the prayer').toBeGreaterThan(400);
  expect(peakOffer, 'Hai sees Một bow after the offering').toBeGreaterThan(400);
});
