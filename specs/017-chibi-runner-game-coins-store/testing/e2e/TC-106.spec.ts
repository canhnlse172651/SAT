import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.3] TC-106 Chế độ đơn giản chơi được chỉ bằng bàn phím; tên nút và lang tiếng Trung', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
  const focused = () =>
    page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      return { cls: e?.className ?? '', text: (e?.innerText ?? '').trim(), tag: e?.tagName ?? '' };
    });
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Câu ${i + 1}/10`)).toBeVisible();
    // 2. tên đọc được + lang của chữ Hán / pinyin
    const opts = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
    for (const t of await opts.all()) {
      const name = ((await t.getAttribute('aria-label')) ?? (await t.innerText())).trim();
      expect(name.length).toBeGreaterThan(0);
      const langs = await t.locator('[lang]').evaluateAll((els) => els.map((e) => e.getAttribute('lang')));
      expect(langs.length).toBeGreaterThan(0);
      for (const l of langs) expect(['zh-Hans', 'zh-Latn-pinyin']).toContain(l);
    }
    await page.waitForTimeout(1650);
    // 1. Tab tới một đáp án, Enter
    let f = await focused();
    for (let k = 0; k < 15 && !f.cls.includes('simple-run__option'); k++) {
      await page.keyboard.press('Tab');
      f = await focused();
    }
    expect(f.cls).toContain('simple-run__option');
    await page.keyboard.press('Enter');
    const nx = page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ });
    await expect(nx).toBeVisible({ timeout: 10_000 });
    f = await focused();
    for (let k = 0; k < 15 && !/^(Câu tiếp|Xem kết quả)$/.test(f.text); k++) {
      await page.keyboard.press('Tab');
      f = await focused();
    }
    expect(f.text).toMatch(/^(Câu tiếp|Xem kết quả)$/);
    if (i === 0) await evidence(page, 'TC-106', 1);
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
  await evidence(page, 'TC-106', 2);
});
