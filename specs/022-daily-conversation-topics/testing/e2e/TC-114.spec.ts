/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, anchors, closeOpened, evidence, newHv, panelHead, playStageMistakes, setOption, story, village, waitPhase } from './helpers';

test.afterEach(closeOpened);

const STAGES = ['Vào quán và gọi món', 'Gọi thêm và đổi món', 'Trò chuyện với đầu bếp', 'Thanh toán', 'Ra về'];
const WORDS1 = ['欢迎光临', '位', '菜单', '碗', '盘', '饺子', '牛肉面', '果汁', '别的', '马上'];

test('[022:AC-19.1] [022:AC-20.1] [022:AC-20.2] [022:AC-20.3] [022:AC-20.4] TC-114 TC-120 TC-121 TC-122 TC-123 the whole restaurant story, its summary, "Học lại", "Về bản đồ"', async ({ browser }) => {
  test.setTimeout(900_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await setOption(page, 'Pinyin', false);
  await setOption(page, 'Nghĩa', false);
  await setOption(page, 'Tự động đọc', false);
  const mistakes = [1, 0, 2, 0, 0];
  const heads: string[] = [];
  const interludes: string[][] = [];
  let firstOrder1 = '';
  for (let s = 1; s <= 5; s++) {
    await waitPhase(page, ['await'], 120_000);
    heads.push(await panelHead(page));
    // TC-114: only the next stage's character carries the marker
    await expect(page.locator('.story-marker')).toHaveCount(1);
    await playStageMistakes(page, mistakes[s - 1]!, async (turn) => {
      if (s === 1 && turn === 1) firstOrder1 = (await page.locator('.conv-option .conv-option__han').allInnerTexts()).join('|');
    });
    if (s < 5) {
      // the "Đã xong chặng {s}/5" notice is checked by TC-115 (it may already be gone when the interlude starts)
      const ph: string[] = [];
      for (let i = 0; i < 400; i++) {
        const st = await story(page);
        if (ph[ph.length - 1] !== st.phase) ph.push(st.phase);
        if (st.phase === 'await' && st.stage === s + 1) break;
        await page.waitForTimeout(100);
      }
      interludes.push(ph);
    }
  }
  console.log('[TC-114]', heads, JSON.stringify(interludes));
  heads.forEach((h, i) => expect(h).toContain(`Chặng ${i + 1}/5 · ${STAGES[i]}`));
  for (const ph of interludes) expect(ph, 'an interlude between stages').toContain('interlude');
  // TC-120
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  const r = page.locator('.story-review');
  await expect(r).toBeVisible();
  const rb = (await r.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(rb.height, 'covers scene and panel').toBeGreaterThan(vp.height * 0.7);
  await expect(r).toContainText('Bạn đã hoàn thành câu chuyện Nhà hàng!');
  await expect(r).toContainText('Số lỗi lần này: 3');
  await expect(r).toContainText('Lần tốt nhất: 3 lỗi');
  const per = (await r.locator('.story-review__stages li').allInnerTexts()).map((x) => x.trim());
  expect(per).toEqual(STAGES.map((n, i) => `Chặng ${i + 1} · ${n}: ${mistakes[i]} lỗi`));
  await evidence(page, 'TC-120', 1);
  // TC-121: "Câu mẫu" by stage, pairs, Hanzi + pinyin + meaning although the switches are off
  const parts = r.locator('.story-review__part');
  for (let i = 0; i < 5; i++) await expect(parts.nth(i).locator('.story-review__h')).toHaveText(`Chặng ${i + 1} · ${STAGES[i]}`);
  const items = r.locator('.conv-review__pair .conv-review__item');
  const n = await items.count();
  expect(n).toBeGreaterThan(10);
  for (let i = 0; i < n; i++) {
    await expect(items.nth(i).locator('.conv-review__han')).not.toBeEmpty();
    await expect(items.nth(i).locator('.conv-review__py')).not.toBeEmpty();
    await expect(items.nth(i).locator('.conv-review__vi')).not.toBeEmpty();
  }
  const firstPair = await r.locator('.conv-review__pair').first().locator('.conv-line__who').allInnerTexts();
  expect(firstPair).toEqual(['Phục vụ', 'Bạn']);
  await evidence(page, 'TC-121', 1);
  // TC-122: "Từ mới", stage 1 = the 10 words; "Nghe"
  const wordParts = parts.filter({ has: page.locator('.conv-review__words') });
  const w1 = (await wordParts.first().locator('.conv-review__words li .conv-review__han').allInnerTexts()).map((x) => x.trim());
  expect(w1).toEqual(WORDS1);
  await page.evaluate(() => ((window as any).__spoken = []));
  const it0 = items.first();
  await it0.getByRole('button', { name: 'Nghe' }).click();
  await page.waitForTimeout(500);
  const wd = wordParts.first().locator('.conv-review__words li').first();
  await wd.getByRole('button', { name: 'Nghe' }).click();
  await page.waitForTimeout(500);
  const spoken = (await page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel').map((x: any) => x.text);
  expect(spoken).toEqual([(await it0.locator('.conv-review__han').innerText()).trim(), '欢迎光临']);
  await evidence(page, 'TC-122', 1);
  // TC-123: "Học lại" → a new run at the door, options reshuffled
  await r.getByRole('button', { name: 'Học lại' }).click();
  await waitPhase(page, ['await']);
  const st = await story(page);
  expect(st.stage).toBe(1);
  expect(st.at).toBe('door');
  const a = await anchors(page);
  expect(Math.hypot(a.you.x - a['meet:door'].x, a.you.y - a['meet:door'].y)).toBeLessThan(90);
  const orders = [firstOrder1];
  await playStageMistakes(page, 0, async (turn) => {
    if (turn === 1) orders.push((await page.locator('.conv-option .conv-option__han').allInnerTexts()).join('|'));
  });
  console.log('[TC-123] orders', orders);
  // "Lần sau: Về bản đồ" — finish this run and leave by the map button
  for (let s = 2; s <= 5; s++) await playStageMistakes(page, 0);
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await page.locator('.story-review').getByRole('button', { name: 'Về bản đồ' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  const v = await village(page);
  expect(Math.hypot(v.player.x - v.doors.conv1[0], v.player.z - v.doors.conv1[1])).toBeLessThan(1.5);
  await evidence(page, 'TC-123', 1);
});
