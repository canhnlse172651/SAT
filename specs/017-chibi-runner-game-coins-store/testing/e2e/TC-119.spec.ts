import { expect, test } from '@playwright/test';
import { STARTER_FIGURES, decodeFigure } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, gv, hvOf, makeClass, rid, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-13.3] TC-119 bạn cùng lớp thấy nhân vật đội vương miện, không thấy trang bị, giá hay xu', async ({ browser }) => {
  test.setTimeout(120_000);
  const g = await gv(browser);
  const h1 = await hvOf(browser, g.page);
  const h2 = await hvOf(browser, g.page);
  await makeClass(g.page, [h1.id, h2.id]);
  await wallet(h1.page, { balance: 2000 });
  await api(h1.page, 'POST', '/api/store/purchases', { itemId: 'hat:crown', price: 2000, requestId: rid() });
  await api(h1.page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female, hat: 'crown' });
  // S09: hv1's figure among the drawn figures (011 / 008 show figures only there)
  await h2.page.goto('/hv/xep-hang');
  const stage = h2.page.locator('[data-figures]').first();
  await expect(stage).toBeAttached({ timeout: 30_000 });
  const codes = ((await stage.getAttribute('data-figures')) ?? '').split(/[\s,;|]+/).filter((c) => c && c !== '-');
  console.log('S09 figure codes', codes);
  expect(codes.map((c) => decodeFigure(c)?.hat)).toContain('crown');
  const text09 = await h2.page.locator('main').innerText();
  expect(text09).not.toMatch(/\d xu|Đã sở hữu|Trang bị của tôi|Số dư|Vương miện/);
  await evidence(h2.page, 'TC-119', 1);
  // S12: no item list, price or xu (011 AC-18.1 shows no figure on S12)
  await h2.page.goto(`/hv/hoc-vien/${h1.id}`);
  await h2.page.waitForLoadState('networkidle');
  const text12 = await h2.page.locator('main').innerText();
  expect(text12).not.toMatch(/\d xu|Đã sở hữu|Trang bị của tôi|Số dư|Kỷ lục|Vương miện/);
  await evidence(h2.page, 'TC-119', 2);
});
