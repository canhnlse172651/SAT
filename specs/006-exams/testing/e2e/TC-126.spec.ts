import { expect, test, type Locator, type Page } from '@playwright/test';
import { evidence, freshStudents, gvPage, hvPage, newClass, panelBoard, posButton, scheduledExam, startOnScreen, uid } from './helpers';

/** Press Tab until `target` has the focus (at most 25 presses); every stop must show a visible focus indicator. */
async function tabTo(p: Page, target: Locator) {
  for (let i = 0; i < 25; i++) {
    await p.keyboard.press('Tab');
    if (await target.evaluate((e) => e === document.activeElement)) {
      await expectVisibleFocus(target);
      return;
    }
  }
  throw new Error(`Tab never reached ${target.toString()}`);
}
async function expectVisibleFocus(target: Locator) {
  const ok = await target.evaluate((e) => {
    const s = getComputedStyle(e);
    return e.matches(':focus-visible') && (s.outlineStyle !== 'none' || s.boxShadow !== 'none');
  });
  expect(ok, `visible focus on ${target.toString()}`).toBe(true);
}
/** Focus stays inside `box` for `n` Tab presses. */
async function trapped(p: Page, box: Locator, n = 6) {
  for (let i = 0; i < n; i++) {
    await p.keyboard.press('Tab');
    expect(await box.evaluate((d) => d.contains(document.activeElement)), `Tab ${i + 1} stays inside`).toBe(true);
  }
}

test('[006:NFR-11] TC-126 keyboard only in exam mode at 390 px and 1280 px: visible focus, traps, focus after moves', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-126 ${uid()}`;
  await scheduledExam(page, { name, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  await startOnScreen(p, name);
  const btn = (n: string) => p.getByRole('button', { name: n, exact: true });
  const exitDialog = p.getByRole('alertdialog', { name: 'Thoát bài thi?' });
  const question = (n: number) => p.locator('[tabindex="-1"]', { has: p.getByRole('region', { name: `Câu ${n}`, exact: true }) });

  /* ---------- 390 px ---------- */
  // 1. Tab through the controls (on question 1 "Câu trước" is disabled; it is reached on question 2 in step 4).
  for (const c of [btn('Nộp bài'), btn('Thoát'), posButton(p), btn('Câu sau ›')]) await tabTo(p, c);
  // 2. "Câu 1/3" with Enter; Tab stays in the board; Esc returns to "Câu 1/3".
  await tabTo(p, posButton(p));
  await p.keyboard.press('Enter');
  const boardDialog = p.getByRole('dialog', { name: 'Bảng số câu' });
  await expect(boardDialog).toBeVisible();
  await expect(boardDialog.getByRole('button', { name: /^Câu 1 · / })).toBeFocused();
  await expectVisibleFocus(boardDialog.getByRole('button', { name: /^Câu 1 · / }));
  await trapped(p, boardDialog);
  await p.keyboard.press('Escape');
  await expect(boardDialog).toHaveCount(0);
  await expect(posButton(p)).toBeFocused();
  // 3. Open again, number 3 → focus at the start of question 3.
  await p.keyboard.press('Enter');
  await expect(boardDialog.getByRole('button', { name: /^Câu 1 · / })).toBeFocused();
  await tabTo(p, boardDialog.getByRole('button', { name: /^Câu 3 · / }));
  await p.keyboard.press('Enter');
  await expect(posButton(p)).toHaveText('Câu 3/3');
  await expect(question(3)).toBeFocused();
  // 4. On question 2 "Câu sau" (to question 3): the button is no longer usable → focus on "Câu 3/3".
  await tabTo(p, btn('‹ Câu trước'));
  await p.keyboard.press('Enter');
  await expect(posButton(p)).toHaveText('Câu 2/3');
  await expect(btn('‹ Câu trước')).toBeFocused();
  await tabTo(p, btn('Câu sau ›'));
  await p.keyboard.press('Enter');
  await expect(posButton(p)).toHaveText('Câu 3/3');
  await expect(posButton(p)).toBeFocused();
  // 5. "Thoát" with Enter → "Ở lại" focused, Tab trapped, Esc back to "Thoát".
  await tabTo(p, btn('Thoát'));
  await p.keyboard.press('Enter');
  await expect(exitDialog.getByRole('button', { name: 'Ở lại' })).toBeFocused();
  await trapped(p, exitDialog, 4);
  await p.keyboard.press('Escape');
  await expect(exitDialog).toHaveCount(0);
  await expect(btn('Thoát')).toBeFocused();
  await evidence(p, 'TC-126', 1);

  /* ---------- 1280 px ---------- */
  await p.setViewportSize({ width: 1280, height: 800 });
  const board = panelBoard(p);
  await expect(board).toBeVisible();
  await expect(posButton(p)).toHaveCount(0);
  // Back to question 1 by keyboard so "Câu sau" is usable for the Tab walk.
  await tabTo(p, board.getByRole('button', { name: /^Câu 1 · / }));
  await p.keyboard.press('Enter');
  await expect(p.getByRole('heading', { name: 'Câu 1/3', exact: true })).toBeVisible();
  // 6. Tab through "Thoát", numbers 1–3, "Câu trước" (on question 2), "Câu sau", "Nộp bài".
  for (const c of [
    btn('Thoát'),
    board.getByRole('button', { name: /^Câu 1 · / }),
    board.getByRole('button', { name: /^Câu 2 · / }),
    board.getByRole('button', { name: /^Câu 3 · / }),
    btn('Câu sau ›'),
    btn('Nộp bài'),
  ])
    await tabTo(p, c);
  await tabTo(p, board.getByRole('button', { name: /^Câu 2 · / }));
  await p.keyboard.press('Enter');
  await tabTo(p, btn('‹ Câu trước'));
  // 7. Number 3 with Enter → focus at the start of question 3.
  await tabTo(p, board.getByRole('button', { name: /^Câu 3 · / }));
  await p.keyboard.press('Enter');
  await expect(p.getByRole('heading', { name: 'Câu 3/3', exact: true })).toBeVisible();
  await expect(question(3)).toBeFocused();
  // 8. On question 2 "Câu sau" → focus on the card heading "Câu 3/3".
  await tabTo(p, board.getByRole('button', { name: /^Câu 2 · / }));
  await p.keyboard.press('Enter');
  await tabTo(p, btn('Câu sau ›'));
  await p.keyboard.press('Enter');
  await expect(p.getByRole('heading', { name: 'Câu 3/3', exact: true })).toBeFocused();
  // 9. "Thoát" with Enter; Tab; Esc → focus back on "Thoát" of the top bar.
  await tabTo(p, btn('Thoát'));
  await p.keyboard.press('Enter');
  await expect(exitDialog.getByRole('button', { name: 'Ở lại' })).toBeFocused();
  await trapped(p, exitDialog, 4);
  await p.keyboard.press('Escape');
  await expect(exitDialog).toHaveCount(0);
  await expect(btn('Thoát')).toBeFocused();
  await evidence(p, 'TC-126', 2);
});
