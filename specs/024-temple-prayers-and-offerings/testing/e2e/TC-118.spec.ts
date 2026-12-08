import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, closeOpened, evidence, inHall, newHv, openTemple, panelMessage, pixelDiff, sitOn, tapWorld, toScreen } from './helpers';

test.afterEach(closeOpened);

const ELSEWHERE = 'Bạn đang ở chùa trên một thẻ hoặc thiết bị khác.';

test('[024:AC-11.8] TC-118 a short network drop: Một stays kneeling on the same cushion for Hai (never gone, cushion never free); the bow after it reaches Hai ≤ 500 ms', async ({ browser }) => {
  test.setTimeout(180_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const id = 10;
  const cushion = CUSHIONS[id]!;
  // Học viên Một và Hai ở "Chánh điện"; Một quỳ trên một bồ đoàn
  await openTemple(mot.page);
  await inHall(mot.page);
  await sitOn(mot.page, id);
  await openTemple(hai.page);
  await inHall(hai.page);
  await hai.page.waitForTimeout(1500);
  const host = (await hai.page.locator('.temple-stage__host').boundingBox())!;
  const at = await toScreen(hai.page, cushion);
  /** Hai's view of Một: "1" = Một's name shown over the cushion, "0" = not shown / elsewhere. */
  const sample = async () => {
    const tr = await hai.page.evaluate(
      (n) =>
        [...document.querySelectorAll<HTMLElement>('.temple-name')]
          .filter((e) => e.textContent === n && getComputedStyle(e).visibility === 'visible')
          .map((e) => Number(/translate\(([-\d.]+)px/.exec(e.style.transform)?.[1] ?? NaN)),
      mot.name,
    );
    return tr.length === 1 && Math.abs(host.x + tr[0]! - at.x) < at.scale * 0.4 ? '1' : '0';
  };
  expect(await sample(), 'before: Hai sees Một on the cushion').toBe('1');
  // 1. Ngữ cảnh của Một mất mạng 3 giây rồi có mạng lại, không tải lại trang
  // 2. Hai quan sát liên tục từ lúc mất mạng tới 15 giây sau
  let watch = '';
  let elsewhere = false;
  let tapMsg = '';
  const t0 = Date.now();
  await mot.ctx.setOffline(true);
  let online = false;
  let tapped = false;
  while (Date.now() - t0 < 18_000) {
    const t = Date.now() - t0;
    if (!online && t >= 3000) {
      await mot.ctx.setOffline(false);
      online = true;
    }
    watch += await sample();
    elsewhere ||= await mot.page.getByText(ELSEWHERE, { exact: true }).isVisible();
    if (!tapped && t >= 9000) {
      // Hai chạm vào bồ đoàn của Một
      tapped = true;
      await tapWorld(hai.page, cushion);
      await expect(panelMessage(hai.page)).toHaveText('Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.', { timeout: 3000 }).catch(() => undefined);
      tapMsg = ((await panelMessage(hai.page).count()) ? await panelMessage(hai.page).innerText() : '').trim();
    }
    await hai.page.waitForTimeout(200);
  }
  await evidence(hai.page, 'TC-118', 2);
  // 3. Một chọn "Lạy Phật": Hai's picture of Một changes ≤ 500 ms
  const q = await toScreen(hai.page, cushion, 0.6);
  const r = q.scale * 1.4;
  const clip = { x: q.x - r, y: q.y - r * 1.4, width: r * 2, height: r * 2.2 };
  const before = await hai.page.screenshot({ clip });
  const t1 = Date.now();
  await mot.page.getByRole('button', { name: 'Lạy Phật' }).click();
  let bow = Infinity;
  while (Date.now() - t1 < 3000) {
    const shot = await hai.page.screenshot({ clip });
    const now = Date.now();
    if ((await pixelDiff(hai.page, before, shot)).diff > 400) {
      bow = now - t1;
      await evidence(hai.page, 'TC-118', 'bow', clip);
      break;
    }
  }
  console.log(JSON.stringify({ watch, samples: watch.length, elsewhere, tapMsg, bow }));
  expect.soft(watch, 'step 2: Hai always sees Một kneeling on the same cushion').toMatch(/^1+$/);
  expect.soft(tapMsg, 'step 2: the cushion is never free').toBe('Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.');
  expect.soft(elsewhere, 'step 2: Một\'s page never shows the other-tab line').toBe(false);
  expect.soft(bow, 'step 3: the bow reaches Hai ≤ 500 ms (upper bound incl. one screenshot)').toBeLessThanOrEqual(500);
});
