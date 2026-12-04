import { expect, test } from '@playwright/test';
import { newClass as newClassOf, newCurriculum, otherGvPage } from '../../../005-exercises/testing/e2e/helpers';
import { DESKTOP, S02, S05, T04, T07, closeOpened, evidence, fullCourse, gvPage, hvPage } from './helpers';

test.afterEach(closeOpened);

const NOT_FOUND = 'Không tìm thấy nội dung';

test('[025:AC-8.1] TC-045 installed app: GV and HV screens work as in the browser at the same addresses; role redirects, A05 and workspace isolation unchanged', async ({ browser }) => {
  test.setTimeout(150_000);
  const g = await gvPage(browser, { viewport: DESKTOP, installed: true });
  const d = await fullCourse(g.page);
  // 1. GV đi qua T01, T04, T07 (lưu một mục)
  await g.page.goto('/gv');
  await expect(g.page).toHaveTitle(/Dashboard/);
  await g.page.goto(T04(d.cls));
  await expect(g.page.getByRole('tablist', { name: 'Chi tiết lớp' })).toBeVisible();
  await expect(g.page).toHaveURL(new RegExp(`${T04(d.cls)}$`));
  await g.page.goto(T07(d.cur, d.les));
  await g.page.getByRole('button', { name: 'Thêm bước học' }).click();
  await expect(g.page.getByText('Đã thêm bước học mới (Nháp) · Đã lưu')).toBeVisible();
  await expect(g.page).toHaveURL(new RegExp(`${T07(d.cur, d.les)}$`));
  await evidence(g.page, 'TC-045', 'T07');
  // 2. HV đi qua S01, S02, S05 (nộp), S10
  const h = await hvPage(browser, { installed: true }, d.students[0]);
  await h.page.goto('/hv');
  await expect(h.page).toHaveTitle(/Lớp của tôi/);
  await h.page.goto(S02(d.cls));
  await expect(h.page).toHaveURL(new RegExp(`${S02(d.cls)}$`));
  await expect(h.page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await h.page.goto(S05(d.cls, d.set));
  await h.page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await h.page.getByRole('radio', { name: /xin chào/ }).check();
  await h.page.getByRole('button', { name: 'Nộp bài', exact: true }).first().click();
  await h.page.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(h.page).toHaveURL(new RegExp(`${S05(d.cls, d.set)}/ket-qua$`));
  await expect(h.page.getByText(/điểm \(100%\)$/)).toBeVisible();
  await h.page.goto('/hv/ho-so');
  await expect(h.page).toHaveTitle(/Hồ sơ/);
  await evidence(h.page, 'TC-045', 'S10');
  // 3. HV mở URL T01 → S01; GV mở URL S01 → T01, S13 → A05
  await h.page.goto('/gv');
  await expect(h.page).toHaveURL(/\/hv$/);
  await g.page.goto('/hv');
  await expect(g.page).toHaveURL(/\/gv$/);
  await g.page.goto('/tu-hoc');
  await expect(g.page.getByText(NOT_FOUND).first()).toBeVisible();
  await evidence(g.page, 'TC-045', 'S13');
  // 4. GV mở T04 của workspace khác → "Không tìm thấy nội dung"
  const other = await otherGvPage(browser);
  const cur = await newCurriculum(other.page);
  const cls = await newClassOf(other.page, cur.id, []);
  await other.ctx.close();
  await g.page.goto(T04(cls.id));
  await expect(g.page.getByText(NOT_FOUND).first()).toBeVisible();
  await evidence(g.page, 'TC-045', 'foreign');
});
