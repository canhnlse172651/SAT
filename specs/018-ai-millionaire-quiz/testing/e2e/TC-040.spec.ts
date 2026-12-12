import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openS25, saveFigure, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-6.2] TC-040 MC cố định giống hệt nhau ở hai workspace, không có cách đổi MC', async () => {
  const a = await newHv({ balance: 100 });
  await saveFigure(a.page, { base: 'female', hair: 'bun' });
  const b = await newHv({ balance: 100 });
  await saveFigure(b.page, { base: 'male', hair: 'bob', skin: 'dark' });
  const seen: string[] = [];
  for (const [n, p] of [['a', a.page], ['b', b.page]] as const) {
    await openS25(p);
    await expect(stepChip(p)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
    const mc = (await p.locator('section[aria-label="Trường quay"]').getAttribute('data-mc-figure')) ?? '';
    seen.push(mc);
    for (const part of ['Nhân vật: Nam', 'Màu da: Sáng', 'Tóc ngắn rẽ ngôi màu Đen', 'Áo: Áo vest', 'Phụ kiện: Cà vạt', 'Quần / Váy: Quần dài', 'Giày dép: Giày da'])
      expect(mc, part).toContain(part);
    await expect(p.getByRole('button', { name: /MC/ })).toHaveCount(0);
    await evidence(p, 'TC-040', n);
  }
  console.log(seen[0]);
  expect(seen[0]).toBe(seen[1]);
});
