/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

const EXPECTED: Record<string, string[]> = {
  'Nón': ['Mũ lưỡi trai, Đã sở hữu, Chung', 'Mũ len, 150 xu, Chung', 'Mũ phù thủy, 300 xu, Chung', 'Nón lá, 2.000 xu, Chung, Cao cấp'],
  'Áo': ['Áo sơ mi', 'Áo hoodie', 'Áo len', 'Áo khoác'],
  'Quần / Váy': ['Quần dài', 'Quần yếm'],
  'Phụ kiện': ['Kính tròn', 'Ba lô', 'Áo choàng', 'Gậy phép thuật', 'Đôi cánh', 'Cờ Việt Nam', 'Thanh kiếm', 'Tấm bằng "HSK9"'],
  'Giày dép': ['Dép xăng-đan', 'Dép lê', 'Giày da', 'Bốt'],
};

test('[017:AC-18.4] TC-078 kệ theo nhóm (giới tính "Chung"): món, giá / "Đã sở hữu", "Cao cấp", thứ tự', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250, owned: ['hat:cap'] });
  await page.goto(S24);
  await expect(page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Chung' })).toHaveAttribute('aria-checked', 'true');
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  for (const [group, names] of Object.entries(EXPECTED)) {
    await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: group }).click();
    await page.waitForTimeout(400);
    const buttons = page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button');
    const labels = await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''));
    if (group === 'Nón') expect(labels).toEqual(names);
    else expect(labels.map((l) => l.split(', ')[0])).toEqual(names);
    if (group === 'Phụ kiện') for (const l of labels.slice(5)) expect(l.endsWith('Cao cấp'), l).toBe(true);
    const ids = await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute('data-item')));
    expect((await booth.getAttribute('data-shelf'))?.split(',')).toEqual(ids);
    // giá / "Đã sở hữu" ngay phía trên chỗ đặt món trên kệ
    for (let k = 0; k < (await buttons.count()); k++) {
      const tag = (await buttons.nth(k).locator('.shelf-item__tag').boundingBox())!;
      const spot = (await buttons.nth(k).locator('.shelf-item__spot').boundingBox())!;
      expect(tag.y + tag.height, `${labels[k]}`).toBeLessThanOrEqual(spot.y + 2);
      expect(Math.abs(tag.x + tag.width / 2 - (spot.x + spot.width / 2))).toBeLessThan(spot.width / 2 + 4);
    }
    await evidence(page, 'TC-078', group.replace(/[^\w]/g, '_'));
  }
});
