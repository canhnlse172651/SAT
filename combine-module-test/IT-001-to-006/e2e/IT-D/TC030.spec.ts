import { expect, test } from '@playwright/test';
import {
  GREETING_TEXT,
  S03,
  S11,
  T06,
  T07,
  exSet,
  greetingSet,
  gvLan,
  hvByEmail,
  hvRow,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  see,
  shot,
  step,
  stepRegion,
  studentId,
  textBlock,
} from './helpers';

test('TC030 [002:AC-9.1] [002:AC-10.1] [002:AC-16.1] [002:AC-16.2] [004:AC-7.6] [004:AC-14.7] [003:AC-19.2] Bước Nháp mới không hiện ở S11/S03 và T21; "Xuất bản" bước → HV thấy bước, "Tiếp" dẫn tới bước mới', async ({
  browser,
}) => {
  const gv = await gvLan(browser);
  const g = gv.page;
  const cur = await newCurriculum(g, 'HSK1 Giao tiếp IT-D03');
  const les = await newLesson(g, cur.id);
  const st1 = await step(g, les.id, 'Chào hỏi', [textBlock(GREETING_TEXT)]);
  await exSet(g, les.id, 'Bộ 1 · Chào hỏi', greetingSet());
  await publishLesson(g, les.id);
  const hv1 = await studentId(g, 'hv1@sat.dev');
  const cls = await newClass(g, 'Lớp HSK1-D03 Sáng', cur.id, [hv1]);
  const hv = await hvByEmail(browser, g, 'hv1@sat.dev');

  // 1. "Thêm sau" on "Chào hỏi", new draft step, "Lưu nháp".
  await g.goto(T07(cur.id, les.id));
  await stepRegion(g, 1).getByRole('button', { name: 'Thêm sau' }).click();
  const s2 = stepRegion(g, 2);
  await s2.getByLabel('Tên bước học', { exact: true }).fill('Giới thiệu bản thân');
  await s2.getByRole('textbox', { name: 'Nội dung khối 1' }).fill('我叫 Minh。');
  await s2.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(g.getByText(/^Đã lưu lúc \d\d:\d\d$/).first()).toBeVisible();
  await expect(s2.getByLabel('Tên bước học', { exact: true })).toHaveValue('Giới thiệu bản thân');
  await expect(s2.getByText('Nháp', { exact: true }).first()).toBeVisible();
  await expect(g.getByRole('button', { name: 'Xuất bản… (1 Nháp)' }).first()).toBeVisible();
  await shot(g, 'TC030', 1);

  // 2. HV S11 tab Bài học: only "1 Chào hỏi".
  await hv.page.goto(S11(cls.id, les.id, 'bai-hoc'));
  const rows = hv.page.locator('[data-screen="S11"] .hv-list .hv-row');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toHaveText(/^1\s*Chào hỏi/);
  await shot(hv.page, 'TC030', 2);

  // 3. S03 "Chào hỏi": no "Trước", last button "Về trang bài".
  await hvRow(hv.page, 'Chào hỏi').click();
  await expect(hv.page).toHaveURL(new RegExp(`${S03(cls.id, st1)}$`));
  const nav = hv.page.getByRole('navigation', { name: 'Chuyển bước học' });
  await expect(nav.getByRole('button', { name: /Trước/ })).toHaveCount(0);
  await expect(nav.getByRole('button', { name: /Tiếp/ })).toHaveCount(0);
  await expect(nav.getByRole('button', { name: 'Về trang bài' })).toBeVisible();
  await shot(hv.page, 'TC030', 3);

  // 4. T06 → "Xem như học viên: Bài 1 · 你好" (T21), tab Bài học.
  await g.goto(T06(cur.id));
  await g
    .getByRole('button', { name: 'Xem như học viên: Bài 1 · 你好' })
    .or(g.getByRole('link', { name: 'Xem như học viên: Bài 1 · 你好' }))
    .click();
  await expect(g.locator('[data-screen="T21"]')).toBeVisible();
  await expect(g.getByRole('tab', { name: /^Bài học\s*1$/ })).toBeVisible();
  const items = g.locator('[data-screen="T21"] article.pv-item');
  await expect(items).toHaveCount(1);
  await expect(g.getByRole('article', { name: 'Chào hỏi' })).toBeVisible();
  await expect(g.getByRole('article', { name: 'Giới thiệu bản thân' })).toHaveCount(0);
  await see(g, 'Không ghi nhận lượt làm, bài nộp hay điểm');
  await shot(g, 'TC030', 4);

  // 5. "Gồm cả mục Nháp".
  await g.getByRole('switch', { name: 'Gồm cả mục Nháp' }).click();
  await expect(items).toHaveCount(2);
  const draft = g.getByRole('article', { name: 'Giới thiệu bản thân' });
  await expect(items.nth(1)).toHaveAttribute('aria-label', 'Giới thiệu bản thân');
  await expect(draft.getByText(/Nháp/).first()).toBeVisible();
  await shot(g, 'TC030', 5);

  // 6. T07: publish the new step.
  await g.goto(T07(cur.id, les.id));
  await stepRegion(g, 2).getByRole('button', { name: 'Xuất bản', exact: true }).click();
  await expect(g.getByText(/^Đã xuất bản · Đã lưu lúc \d\d:\d\d$/).first()).toBeVisible();
  await expect(g.getByRole('button', { name: 'Xuất bản… (1 Nháp)' })).toHaveCount(0);
  await shot(g, 'TC030', 6);

  // 7. HV reloads S11: both steps; "Tiếp" from "Chào hỏi" opens the new step.
  await hv.page.goto(S11(cls.id, les.id, 'bai-hoc'));
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toHaveText(/^1\s*Chào hỏi/);
  await expect(rows.nth(1)).toHaveText(/^2\s*Giới thiệu bản thân/);
  await hvRow(hv.page, 'Chào hỏi').click();
  const next = nav.getByRole('button', { name: /Tiếp ›\s*Giới thiệu bản thân/ });
  await expect(next).toBeVisible();
  await next.click();
  await expect(
    hv.page.getByRole('heading', { level: 1, name: 'Giới thiệu bản thân' }),
  ).toBeVisible();
  await see(hv.page, '我叫 Minh。');
  await shot(hv.page, 'TC030', 7);
});
