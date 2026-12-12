import { expect, test } from '@playwright/test';
import { type Page } from '@playwright/test';
import { closeOpened, evidence, key, newHv, openS25, quizState, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

const focused = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    if (!e) return { name: '', visible: false, top: 0 };
    const cs = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return {
      name: (e.getAttribute('aria-label') || (e as HTMLInputElement).labels?.[0]?.innerText || e.innerText || '').trim(),
      visible: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none',
      top: r.top,
    };
  });

/** Tab (at most 25 times) until `name` holds the focus; returns the focus order seen. */
async function tabTo(page: Page, name: RegExp) {
  const order: { name: string; visible: boolean; top: number }[] = [];
  for (let k = 0; k < 25; k++) {
    await page.keyboard.press('Tab');
    const f = await focused(page);
    order.push(f);
    if (name.test(f.name)) {
      expect(f.visible, `tiêu điểm nhìn thấy trên "${f.name}"`).toBe(true);
      return order;
    }
  }
  throw new Error(`không Tab tới ${name}: ${order.map((o) => o.name).join(' → ')}`);
}

test('[018:AC-14.1] TC-087 Chơi hết một lượt chỉ bằng bàn phím', async () => {
  const { page } = await newHv({ balance: 100 });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  const orders: string[] = [];
  for (let s = 1; s <= 8; s++) {
    const o = await tabTo(page, /^Tiếp$/);
    orders.push(o.map((x) => x.name).join(' → '));
    await page.keyboard.press('Enter');
    if (s < 8) await expect(stepChip(page)).toHaveText(`Thể lệ · Bước ${s + 1}/8`);
  }
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeVisible();
  await tabTo(page, /^Số xu cược/);
  await page.keyboard.type('10');
  await page.keyboard.press('Enter');
  const dlg = page.getByRole('alertdialog', { name: 'Xác nhận đặt cược' });
  await expect(dlg).toBeVisible();
  await tabTo(page, /^Xác nhận cược$/);
  await page.keyboard.press('Enter');
  await expect(page.getByText('Câu 1/20', { exact: true })).toBeVisible({ timeout: 15_000 });
  const k = await key(page);
  for (let i = 0; i < 3; i++) {
    const wrong = (k.questions[i]!.correct + 1) % 4;
    await page.keyboard.press(i % 2 === 0 ? String(wrong + 1) : 'ABCD'[wrong]!.toLowerCase());
    if (i < 2) {
      await tabTo(page, /^Câu tiếp$/);
      await page.keyboard.press('Enter');
      await expect(page.getByText(`Câu ${i + 2}/20`, { exact: true })).toBeVisible();
    }
  }
  await tabTo(page, /^Xem kết quả$/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible();
  expect((await quizState(page)).panel).toBe('result');
  console.log('tab order step 1:', orders[0]);
  await evidence(page, 'TC-087', 1);
});
