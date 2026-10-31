import { expect, test } from '@playwright/test';
import { S05, classWithSets, cloze, evidence, expectAtTop, gvPage, hvPage, mcqs, set, shownCounts } from './helpers';

test('[005:AC-14.11] [005:AC-14.4] TC-149 changing page keeps the answers, no question asked', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const qs: unknown[] = mcqs(12);
  qs[4] = cloze('Điền câu 5', '我[[是]]越南人。');
  const d = await classWithSets(gv, [{ title: 'Bộ 12 câu', content: set(qs) }]);
  const setId = d.sets[0]!;
  const { page } = await hvPage(browser, d.students[0]!);
  const dialogs: string[] = [];
  page.on('dialog', (dlg) => {
    dialogs.push(dlg.type());
    void dlg.dismiss();
  });
  await page.goto(S05(d.cls, setId));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect(page.getByText('Câu 1/12')).toBeVisible();
  // Every text the save state shows, in order.
  await page.evaluate(() => {
    const w = window as unknown as { saveStates: string[] };
    w.saveStates = [];
    const s = document.querySelector('.ex-learn__head [role="status"]')!;
    new MutationObserver(() => w.saveStates.push(s.textContent ?? '')).observe(s, { childList: true, subtree: true, characterData: true });
  });
  const q2 = () => page.getByRole('region', { name: 'Câu 2', exact: true }).getByRole('radio', { name: /^A\s*Đúng/ });
  const q5 = () => page.getByRole('textbox', { name: 'Câu 5 · chỗ trống 1' });

  // 1. Answer Q2, type in Q5, "Trang sau" within a second.
  const t0 = Date.now();
  await q2().click();
  await q5().fill('是');
  await page.getByRole('button', { name: 'Trang sau' }).click();
  expect(Date.now() - t0).toBeLessThan(1_000);
  // 2. No confirmation, no leave warning; page 2 = Q6–Q10 with Q6 at the top; "Đang lưu…" then "Đã lưu".
  await expect(shownCounts(page)).toHaveText(['Câu 6/12', 'Câu 7/12', 'Câu 8/12', 'Câu 9/12', 'Câu 10/12']);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: /^Đã lưu$/ })).toBeVisible();
  const states = await page.evaluate(() => (window as unknown as { saveStates: string[] }).saveStates);
  expect(states.indexOf('Đang lưu…')).toBeGreaterThanOrEqual(0);
  expect(states.lastIndexOf('Đã lưu')).toBeGreaterThan(states.indexOf('Đang lưu…'));
  expect(dialogs).toEqual([]);
  await evidence(page, 'TC-149', 1);
  await expectAtTop(page, 6);
  // 3. "Trang trước": the answers of Q2 and Q5 are still there.
  await page.getByRole('button', { name: 'Trang trước' }).click();
  await expect(page.getByText('Câu 1/12')).toBeVisible();
  await expect(q2()).toBeChecked();
  await expect(q5()).toHaveValue('是');
  // 4. Reload, "Tiếp tục làm": both answers were saved.
  await page.reload();
  await page.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await expect(shownCounts(page).first()).toBeVisible();
  if (!(await page.getByText('Câu 2/12').isVisible())) await page.getByRole('button', { name: 'Trang 1', exact: true }).click();
  await expect(q2()).toBeChecked();
  await expect(q5()).toHaveValue('是');
  expect(dialogs).toEqual([]);
  await evidence(page, 'TC-149', 2);
});
