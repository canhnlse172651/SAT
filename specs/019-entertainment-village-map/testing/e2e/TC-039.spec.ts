/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, api, closeOpened, hvOf, newWorkspace } from './helpers';

test.afterEach(closeOpened);

// K12/5 (test-cases.md): 12 HSK 1 and 5 HSK 2 words taken from VOC30
const H1 = [['爱', 'ài', 'yêu'], ['八', 'bā', 'tám'], ['爸爸', 'bàba', 'bố'], ['杯子', 'bēizi', 'cái cốc'], ['北京', 'Běijīng', 'Bắc Kinh'], ['本', 'běn', 'quyển'], ['不', 'bù', 'không'], ['菜', 'cài', 'món ăn'], ['茶', 'chá', 'trà'], ['吃', 'chī', 'ăn'], ['出租车', 'chūzūchē', 'xe taxi'], ['打电话', 'dǎ diànhuà', 'gọi điện thoại']];
const H2 = [['吧', 'ba', 'nhé'], ['白', 'bái', 'trắng'], ['百', 'bǎi', 'trăm'], ['帮助', 'bāngzhù', 'giúp đỡ'], ['报纸', 'bàozhǐ', 'tờ báo']];

test('[019:AC-9.1] TC-039 the runner lobby: today, record, "Cách chơi", HSK levels (K12/5), no modes', async ({ browser }) => {
  test.setTimeout(300_000);
  // WS riêng: a new GV's workspace, one activated HV; every dev call with that HV's session
  const ws = await newWorkspace(browser);
  const { page } = await hvOf(browser, ws.page, { viewport: PHONE });
  const words = [
    ...H1.map(([hanzi, pinyin, meaning]) => ({ level: 1, hanzi, pinyin, meaning })),
    ...H2.map(([hanzi, pinyin, meaning]) => ({ level: 2, hanzi, pinyin, meaning })),
  ];
  const k = await api<any>(page, 'POST', '/api/dev/game/vocabulary', { replace: true, words });
  console.log('[TC-039] K12/5 answer', JSON.stringify(k));
  expect(k).toMatchObject({ 1: 12, 2: 5 });
  for (const [lvl, n] of Object.entries(k)) if (lvl !== '1' && lvl !== '2') expect(n).toBe(0);
  // one HSK 1 run played like a user: "Vào chơi", run a few seconds, "Tạm dừng" → "Kết thúc lượt" → "Về Trò chơi"
  await page.goto(RUNNER);
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' }, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\/luot-choi/, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Tạm dừng' }).waitFor({ timeout: 30_000 });
  await page.waitForTimeout(5000);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.getByRole('button', { name: 'Kết thúc lượt' }).click({ timeout: 10_000 });
  const confirm = page.getByRole('dialog').getByRole('button', { name: 'Kết thúc lượt' });
  if (await confirm.isVisible().catch(() => false)) await confirm.click({ timeout: 3000 }).catch(() => undefined); // the pause panel goes away as the result opens
  await page.getByRole('button', { name: 'Về Trò chơi' }).click({ timeout: 20_000 });
  // 1. the lobby
  await page.goto(RUNNER);
  await expect(page.getByText(/^Hôm nay: \d+\/300 xu$/)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/^Kỷ lục: \d+ m$/)).toBeVisible();
  console.log('[TC-039] record line:', await page.getByText(/^Kỷ lục/).innerText());
  // 2. "Cách chơi" opens 017's panel
  await page.getByRole('button', { name: 'Cách chơi' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  // 3. "Cấp HSK": 7 levels, HSK 1 chosen, HSK 2 "— Chưa đủ từ" (off) like 3 – 7-9
  const opts = await page.getByLabel('Cấp HSK').locator('option').evaluateAll((o) => o.map((e) => ({ t: (e as HTMLOptionElement).text, d: (e as HTMLOptionElement).disabled, s: (e as HTMLOptionElement).selected })));
  console.log('[TC-039] levels', JSON.stringify(opts));
  expect(opts).toHaveLength(7);
  expect(opts[0]).toMatchObject({ t: 'HSK 1', d: false });
  expect(opts.find((o) => o.s)?.t).toBe('HSK 1');
  expect(opts[1]).toMatchObject({ t: 'HSK 2 — Chưa đủ từ', d: true });
  for (const o of opts.slice(2)) expect(o).toMatchObject({ d: true, t: expect.stringMatching(/— Chưa đủ từ$/) });
  // 4. no "Chế độ chơi" / "3D" / "Chế độ đơn giản" anywhere on the page
  await expect(page.getByText('Chế độ chơi')).toHaveCount(0);
  await expect(page.getByText('Chế độ đơn giản')).toHaveCount(0);
  await expect(page.getByRole('radio', { name: '3D' })).toHaveCount(0);
});
