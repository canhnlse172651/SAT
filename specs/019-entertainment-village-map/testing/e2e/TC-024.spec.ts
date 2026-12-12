import { expect, test } from '@playwright/test';
import { HD, closeOpened, drag, evidence, newHv, openMap, quizQuit, quizRound, setBalance, voc30, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-6.2] TC-024 "Lịch sử xu" over the map keeps the view; the walk goes on', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD });
  await voc30(page);
  await setBalance(page, 500);
  await quizRound(page); // a transaction "Đặt cược …"
  await quizQuit(page);
  await openMap(page);
  // 1. drag the map (the chibi stands), open "Lịch sử xu", close it
  await drag(page, 640, 400, -150, -60);
  await page.waitForTimeout(400);
  const before = await village(page);
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('listitem').first()).toBeVisible();
  const rows = await sheet.getByRole('listitem').count();
  expect(rows).toBeGreaterThan(0);
  expect(rows).toBeLessThanOrEqual(100);
  await evidence(page, 'TC-024', 1);
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await page.waitForTimeout(400);
  const after = await village(page);
  expect(after.target).toEqual(before.target);
  expect(after.zoom).toBeCloseTo(before.zoom, 4);
  // 2. tap a far sidewalk point; while walking open "Lịch sử xu", wait 2 s, close
  await page.getByRole('button', { name: 'Về nhân vật' }).click();
  await page.waitForTimeout(500);
  const s = (await village(page)).spots.farSidewalk as [number, number];
  await page.mouse.click(s[0], s[1]);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  const p0 = (await village(page)).player;
  const t0 = (await village(page)).target;
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(2000);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const v2 = await village(page);
  expect(Math.hypot(v2.player.x - p0.x, v2.player.z - p0.z), 'the chibi went on walking').toBeGreaterThan(1);
  expect(v2.zoom).toBeCloseTo(after.zoom, 4);
  // AC-13.1: the view follows the chibi, keeping it ≥ 20 % from every edge
  expect(v2.follow).toBe(true);
  expect(v2.player.sx).toBeGreaterThanOrEqual(HD.width * 0.2);
  expect(v2.player.sx).toBeLessThanOrEqual(HD.width * 0.8);
  expect(v2.player.sy).toBeGreaterThanOrEqual(HD.height * 0.2);
  expect(v2.player.sy).toBeLessThanOrEqual(HD.height * 0.8);
  void t0;
  // 3. a new HV without transactions
  const n = await newHv(browser, { viewport: HD });
  await openMap(n.page);
  await n.page.getByRole('button', { name: 'Lịch sử xu' }).click();
  await expect(n.page.getByText('Chưa có giao dịch nào. Chơi một lượt để nhận xu đầu tiên.')).toBeVisible();
});
