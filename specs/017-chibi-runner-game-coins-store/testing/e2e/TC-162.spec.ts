import { expect, test } from '@playwright/test';
import { closeOpened, newPage, newWorkspace, T28 } from './helpers';

test.afterAll(closeOpened);

const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(a.length * 0.95) - 1]!;

test('[017:NFR-11] TC-162 T28: 34 món p95 ≤ 2 s, lưu / khôi phục p95 ≤ 1 s, bàn phím, không cuộn ngang 1024 – 1920 px', async ({ browser }) => {
  test.setTimeout(400_000);
  const { ctx, page } = await newWorkspace(browser);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 10e6 / 8 });
  const load: number[] = [];
  const save: number[] = [];
  const restore: number[] = [];
  for (let k = 0; k < 20; k++) {
    const t0 = Date.now();
    await page.goto(T28, { waitUntil: 'commit' });
    await expect(page.locator('li.prices__row')).toHaveCount(34, { timeout: 15_000 });
    await expect.poll(() => page.locator('li.prices__row svg, li.prices__row img').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0).length), { timeout: 15_000, intervals: [50] }).toBeGreaterThanOrEqual(34);
    load.push(Date.now() - t0);
    // lưu
    const f = page.getByRole('textbox', { name: 'Giá (xu) của Mũ len' });
    await f.fill(String(160 + k));
    let t = Date.now();
    await page.getByRole('button', { name: 'Lưu giá Mũ len' }).click();
    await expect(page.getByText(`Đã lưu giá Mũ len: ${160 + k} xu.`)).toBeVisible({ timeout: 10_000 });
    save.push(Date.now() - t);
    // khôi phục
    await page.getByRole('button', { name: 'Khôi phục giá mặc định của Mũ len' }).click();
    t = Date.now();
    await page.getByRole('button', { name: 'Khôi phục', exact: true }).click();
    await expect(f).toHaveValue('150', { timeout: 10_000 });
    restore.push(Date.now() - t);
  }
  // bàn phím: Tab tới ô giá, nhập, Enter lưu; Tab tới "Khôi phục", Enter, xác nhận
  const f = page.getByRole('textbox', { name: 'Giá (xu) của Nón lá' });
  await f.focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('2100');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Đã lưu giá Nón lá: 2.100 xu.')).toBeVisible();
  let name = '';
  for (let k = 0; k < 4 && !name.startsWith('Khôi phục giá mặc định của Nón lá'); k++) {
    await page.keyboard.press('Tab');
    name = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  }
  expect(name).toBe('Khôi phục giá mặc định của Nón lá');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Khôi phục', exact: true })).toBeVisible();
  let fx = '';
  for (let k = 0; k < 4 && fx !== 'Khôi phục'; k++) {
    fx = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.innerText.trim() ?? '');
    if (fx !== 'Khôi phục') await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Enter');
  await expect(f).toHaveValue('2000');
  const unnamed = await page.locator('main').locator('input, button').evaluateAll((els) => els.filter((e) => !(e.getAttribute('aria-label') || (e as HTMLElement).innerText.trim() || (e as HTMLInputElement).labels?.length)).length);
  expect(unnamed).toBe(0);
  // 1024 – 1920 px
  const overflow: Record<number, number> = {};
  for (const width of [1024, 1280, 1440, 1920]) {
    const p = await newPage(browser, { viewport: { width, height: 900 } });
    await p.ctx.addCookies(await ctx.cookies());
    await p.page.goto(T28);
    await expect(p.page.locator('li.prices__row')).toHaveCount(34, { timeout: 15_000 });
    overflow[width] = await p.page.evaluate(() => document.scrollingElement!.scrollWidth - document.scrollingElement!.clientWidth);
    await p.ctx.close();
  }
  console.log(JSON.stringify({ p95: { load: p95(load), save: p95(save), restore: p95(restore) }, load, save, restore, overflow }));
  expect(p95(load)).toBeLessThanOrEqual(2000);
  expect(p95(save)).toBeLessThanOrEqual(1000);
  expect(p95(restore)).toBeLessThanOrEqual(1000);
  expect(Object.values(overflow).every((v) => v <= 0)).toBe(true);
});
