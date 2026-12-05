import { expect, test } from '@playwright/test';
import { STORE_ITEMS, genderLabel, itemName } from '../../../../packages/shared/src/store';
import { closeOpened, evidence, gv, hvOf, newHv, newWorkspace, S24, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-20.1] TC-179 giới tính của món giống nhau ở mọi workspace, không đổi được', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await gv(browser);
  const b = await newWorkspace(browser);
  const hvA = await newHv(browser);
  const hvB = await hvOf(browser, b.page);
  const expected = STORE_ITEMS.map((i) => `${itemName(i.id)}: Giới tính: ${genderLabel(i.gender)}`);
  for (const [k, g] of [['A', a.page], ['B', b.page]] as const) {
    await g.goto(T28);
    const rows = g.locator('li.prices__row');
    await expect(rows).toHaveCount(34, { timeout: 20_000 });
    const got = await rows.evaluateAll((els) => els.map((e) => `${e.getAttribute('aria-label')}: ${[...e.querySelectorAll('span')].map((s) => s.textContent ?? '').find((t) => t.startsWith('Giới tính: '))}`));
    expect(got).toEqual(expected);
    // không có ô / nút đổi giới tính
    await expect(g.getByRole('combobox', { name: /Giới tính/ })).toHaveCount(0);
    await expect(g.getByRole('button', { name: /giới tính/i })).toHaveCount(0);
    await evidence(g, 'TC-179', `T28-${k}`);
  }
  for (const [k, h] of [['A', hvA.page], ['B', hvB.page]] as const) {
    await h.goto(S24);
    const facts = h.locator('.store-detail__facts');
    for (const [group, gender, name, want] of [['Quần / Váy', 'Nữ', 'Váy ngắn', 'Nữ'], ['Áo', 'Nam', 'Áo vest', 'Nam'], ['Phụ kiện', 'Chung', 'Kính tròn', 'Chung']]) {
      await h.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: gender! }).click();
      await h.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: group! }).click();
      await h.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: new RegExp(`^${name},`) }).click();
      await expect(facts).toContainText(`Giới tính${want}`);
    }
    await expect(h.getByRole('combobox', { name: /Giới tính/ })).toHaveCount(0);
    await evidence(h, 'TC-179', `S24-${k}`);
  }
});
