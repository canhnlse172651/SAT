import { expect, test, type Page } from '@playwright/test';
import { answerUi, closeOpened, evidence, newHv, nextUi, playUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 360_000 });
test.use({ actionTimeout: 20_000 });

/** The top row of the question panel: the chips on the same line as "Câu n/20" (same vertical centre). */
async function topRow(page: Page) {
  return page.locator('.quiz-question .quiz-panel__top').first().evaluate((row) => {
    const chips = Array.from(row.querySelectorAll('.quiz-chip')) as HTMLElement[];
    const q = chips.find((e) => /^Câu \d+\/20$/.test((e.textContent ?? '').trim()));
    if (!q) return { texts: [] as string[] };
    const qr = q.getBoundingClientRect();
    const mid = qr.top + qr.height / 2;
    const texts = chips
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.height > 0 && Math.abs(r.top + r.height / 2 - mid) < qr.height / 2;
      })
      .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim());
    return { texts };
  });
}

test('[018:AC-12.7] [018:AC-4.3] [018:AC-12.4] TC-131 Hàng trên của bảng câu hỏi có "Số dư: … xu" mới ngay sau cược và sau khi thắng; dấu chấm hàng nghìn', async () => {
  // 1.
  const { page } = await newHv({ balance: 1000 });
  await startRound(page, 100);
  const r1 = await topRow(page);
  console.log('row 1', JSON.stringify(r1.texts));
  for (const t of ['Câu 1/20', 'Sai 0/2', 'Cược: 100 xu', 'Số dư: 900 xu']) expect(r1.texts.join(' | ')).toContain(t);
  await evidence(page, 'TC-131', 1);
  // 2. wrong 1, 2; right 3 – 20
  await playUi(page, 'ww' + 'r'.repeat(18));
  await expect(page.getByRole('button', { name: 'Xem kết quả' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Số dư: 1.200 xu')).toBeVisible({ timeout: 10_000 });
  const r2 = await topRow(page);
  console.log('row 20', JSON.stringify(r2.texts));
  expect(r2.texts.join(' | ')).toContain('Số dư: 1.200 xu');
  await evidence(page, 'TC-131', 2);
  // 3.
  const other = await newHv({ balance: 12000 });
  await startRound(other.page, 10);
  const r3 = await topRow(other.page);
  console.log('row other', JSON.stringify(r3.texts));
  expect(r3.texts.join(' | ')).toContain('Số dư: 11.990 xu');
  await evidence(other.page, 'TC-131', 3);
  void answerUi;
  void nextUi;
});
