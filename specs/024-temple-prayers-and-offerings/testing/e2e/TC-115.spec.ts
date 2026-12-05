import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { HD, api, closeOpened, enterHall, evidence, newHv, offerBox, openOffering, openPrayer, openTemple, panelMessage, prayerBox, prayerField, setBalance, sitOn, txs } from './helpers';

test.afterEach(closeOpened);

const NOTICE = 'Hoàn thành nhiệm vụ "Cầu nguyện và cúng dường ở Chùa"! Mở Nhiệm vụ trên bản đồ để nhận +40 xu.';
const temple1 = async (page: Page) => (await api(page, 'GET', '/api/missions/today')).missions[1];

async function pray(page: Page, text: string) {
  await openPrayer(page);
  await prayerField(page).fill(text);
  await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  await expect(prayerBox(page)).toHaveCount(0);
  await expect(panelMessage(page)).toHaveText('Lời cầu nguyện của bạn đã được gửi.');
}
async function offer10(page: Page) {
  await openOffering(page);
  const box = offerBox(page);
  await box.getByRole('button', { name: '10 xu', exact: true }).click();
  await box.getByRole('button', { name: 'Cúng dường 10 xu' }).click();
  await page.getByRole('alertdialog', { name: 'Xác nhận cúng dường' }).getByRole('button', { name: 'Xác nhận' }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(box).toHaveCount(0);
  await expect(panelMessage(page)).toHaveText('Bạn đã cúng dường 10 xu. Cảm ơn tấm lòng của bạn.');
}

test('[024:AC-10.7] [024:AC-8.6] TC-115 a prayer and a debited offering complete "Cầu nguyện và cúng dường ở Chùa" once, with the notice on S32 and no xu from the temple', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: HD });
  await setBalance(page, 500);
  await api(page, 'POST', '/api/dev/missions', { ids: ['topic', 'temple', 'run-1'], progress: [0, 0, 0] });
  await openTemple(page);
  await enterHall(page);
  await sitOn(page, 9);
  const notice = page.locator('.mission-notice');
  // 1. Gửi 1 lời cầu nguyện
  await pray(page, 'Con cầu mong mọi người khỏe mạnh.');
  await page.waitForTimeout(2500);
  let m = await temple1(page);
  console.log('step 1', JSON.stringify(m));
  expect(m.id).toBe('temple');
  expect([m.progress, m.target]).toEqual([1, 2]);
  expect(m.state).toBe('doing');
  await expect(notice).toHaveCount(0);
  // 2. Cúng dường 10 xu → "Xác nhận"
  await offer10(page);
  await expect(notice).toBeVisible({ timeout: 5000 });
  await expect(notice.locator('.mission-notice__text')).toHaveText(NOTICE);
  const nb = (await notice.boundingBox())!;
  const pb = (await page.locator('.temple-panel').boundingBox())!;
  expect(nb.y).toBeLessThan(HD.height / 3);
  expect(nb.y + nb.height).toBeLessThanOrEqual(pb.y);
  const focusInNotice = await page.evaluate(() => !!document.activeElement?.closest('.mission-notice, .mission-notice-slot'));
  expect(focusInNotice).toBe(false);
  m = await temple1(page);
  console.log('step 2', JSON.stringify(m));
  expect([m.progress, m.target]).toEqual([2, 2]);
  expect(m.state).toBe('done');
  await evidence(page, 'TC-115', 2);
  await expect(notice).toHaveCount(0, { timeout: 9000 });
  // 3. Cúng dường thêm 10 xu và gửi thêm 1 lời cầu nguyện
  await offer10(page);
  await pray(page, 'Lời cầu nguyện thêm.');
  await page.waitForTimeout(3000);
  await expect(notice).toHaveCount(0);
  m = await temple1(page);
  expect([m.progress, m.target]).toEqual([2, 2]);
  // "Lịch sử xu": only "Cúng dường ở chùa" rows, no credit from the temple
  const t = await txs(page);
  console.log('txs', JSON.stringify(t.map((x: any) => [x.kind, x.amount, x.label ?? x.title ?? ''])));
  expect(t.filter((x: any) => x.kind === 'offering').map((x: any) => x.amount)).toEqual([-10, -10]);
  expect(t.filter((x: any) => x.amount > 0)).toEqual([]);
  expect(t.every((x: any) => x.kind === 'offering')).toBe(true);
  await evidence(page, 'TC-115', 3);
});
