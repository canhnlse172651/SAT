import { expect, test } from '@playwright/test';
import {
  A05,
  S03,
  S11,
  T07,
  deckBlock,
  gvLan,
  hvByEmail,
  hvRow,
  markCard,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  shot,
  step,
  studentId,
  textBlock,
} from './helpers';

test('TC040 [002:AC-18.1] [002:AC-18.2] [002:AC-18.4] [004:AC-8.3] [004:AC-8.4] [003:AC-17.1] [003:AC-17.5] Lưu trữ bước học → biến mất với HV ở mọi lớp, S03 → A05; khôi phục → hiện lại đúng vị trí với "Đã thuộc 3/5"', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D13');
  const les = await newLesson(g, cur.id);
  const st1 = await step(g, les.id, 'Chào hỏi', [deckBlock()]);
  await step(g, les.id, 'Giới thiệu bản thân', [textBlock('我叫 Minh。')]);
  await publishLesson(g, les.id);
  const [hv1, hv2] = [await studentId(g, 'hv1@sat.dev'), await studentId(g, 'hv2@sat.dev')];
  const sang = await newClass(g, 'Lớp HSK1-D13 Sáng', cur.id, [hv1]);
  const chieu = await newClass(g, 'Lớp HSK1-D13 Chiều', cur.id, [hv2]);
  const a = await hvByEmail(browser, g, 'hv1@sat.dev');
  const b = await hvByEmail(browser, g, 'hv2@sat.dev');
  for (const c of ['c1', 'c2', 'c3']) await markCard(a.page, sang.id, st1, 'k1', c, 'known');
  const stepRows = (p: typeof a.page) => p.locator('[data-screen="S11"] .hv-list .hv-row');

  // 1. "Lưu trữ" on "Chào hỏi": no confirmation.
  await g.goto(T07(cur.id, les.id));
  const item = g.locator(`[data-item="${st1}"]`);
  await item.getByRole('button', { name: 'Lưu trữ' }).click();
  await expect(g.getByRole('alertdialog')).toHaveCount(0);
  await see(g, 'Đã lưu trữ · Đã lưu');
  await expect(item).toHaveCount(0);
  const sw = g.getByRole('switch', { name: 'Hiện mục lưu trữ (1)' });
  await expect(sw).toBeVisible();
  await shot(g, 'TC040', 1);

  // 2. HV1: S11 only "1 Giới thiệu bản thân"; S03 link → A05.
  await a.page.goto(S11(sang.id, les.id, 'bai-hoc'));
  await expect(stepRows(a.page)).toHaveCount(1);
  await expect(stepRows(a.page).first()).toHaveText(/^1\s*Giới thiệu bản thân/);
  await a.page.goto(S03(sang.id, st1));
  await see(a.page, A05);
  await expect(a.page.getByText('Chào hỏi')).toHaveCount(0);
  await shot(a.page, 'TC040', 2);

  // 3. HV2 (Chiều).
  await b.page.goto(S11(chieu.id, les.id, 'bai-hoc'));
  await expect(stepRows(b.page)).toHaveCount(1);
  await expect(stepRows(b.page).first()).toHaveText(/^1\s*Giới thiệu bản thân/);
  await shot(b.page, 'TC040', 3);

  // 4. "Hiện mục lưu trữ (1)" → "Khôi phục".
  await sw.click();
  await item.getByRole('button', { name: 'Khôi phục' }).click();
  await expect(g.getByRole('alertdialog')).toHaveCount(0);
  await see(g, 'Đã khôi phục · Đã lưu');
  await expect(item.locator('.cur-item__ord')).toHaveText('1');
  await expect(item.getByText('Đã xuất bản', { exact: true }).first()).toBeVisible();
  await shot(g, 'TC040', 4);

  // 5. HV1 reloads S11 → both steps; "Chào hỏi" keeps "Đã thuộc 3/5".
  await a.page.goto(S11(sang.id, les.id, 'bai-hoc'));
  await expect(stepRows(a.page)).toHaveCount(2);
  await expect(stepRows(a.page).nth(0)).toHaveText(/^1\s*Chào hỏi/);
  await expect(stepRows(a.page).nth(1)).toHaveText(/^2\s*Giới thiệu bản thân/);
  await hvRow(a.page, 'Chào hỏi').click();
  await see(a.page, '5 thẻ · Đã thuộc 3/5');
  await shot(a.page, 'TC040', 5);

  // 6. HV2 reloads S11.
  await b.page.reload();
  await expect(stepRows(b.page)).toHaveCount(2);
  await expect(stepRows(b.page).nth(0)).toHaveText(/^1\s*Chào hỏi/);
  await expect(stepRows(b.page).nth(1)).toHaveText(/^2\s*Giới thiệu bản thân/);
  await shot(b.page, 'TC040', 6);
});
