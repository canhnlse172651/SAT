import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, levelSelect, makeWords, newHv, placeBet, quitUi, toBet, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.2] TC-017 Ô "Cấp HSK": thứ tự, "Chưa đủ từ" khi < 20 từ, chọn sẵn cấp vừa chơi', async () => {
  const h = await newHv({ balance: 100 });
  await words(h.gvPage, makeWords(3, 19, { tag: 'c' }), false);
  await words(h.gvPage, makeWords(4, 20, { tag: 'd' }), false);
  const page = h.page;
  await toBet(page);
  const opts = await levelSelect(page).locator('option').evaluateAll((els) =>
    els.map((e) => ({ v: (e as HTMLOptionElement).value, t: e.textContent ?? '', off: (e as HTMLOptionElement).disabled })),
  );
  expect(opts.map((o) => o.t.split(' — ')[0])).toEqual(['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7–9']);
  for (const o of opts) {
    const playable = o.t.startsWith('HSK 1') || o.t.startsWith('HSK 4');
    expect(o.off, o.t).toBe(!playable);
    if (playable) expect(o.t).not.toContain('Chưa đủ từ');
    else expect(o.t).toContain('Chưa đủ từ');
  }
  await expect(levelSelect(page)).toHaveValue('1');
  await evidence(page, 'TC-017', 1);
  await placeBet(page, 10, '4');
  await quitUi(page);
  await btn(page, 'Chơi lại').click();
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeVisible();
  await expect(levelSelect(page)).toHaveValue('4');
  await evidence(page, 'TC-017', 2);
});
