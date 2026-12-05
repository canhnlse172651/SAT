import { expect, test, type Page } from '@playwright/test';
import { api, closeOpened, evidence, gv, hvOf, makeClass, newPage, S24, start3d, T28, uid } from './helpers';

test.afterAll(closeOpened);

const cart = (p: Page) => p.getByRole('link', { name: 'Cửa hàng', exact: true }).or(p.getByRole('button', { name: 'Cửa hàng', exact: true }));

test('[017:AC-17.5] TC-171 không có nút giỏ hàng ở S23, S08 (thi), S24, A05, màn hình GV và khách', async ({ browser }) => {
  test.setTimeout(180_000);
  const g = await gv(browser);
  const h = await hvOf(browser, g.page);
  const cls = await makeClass(g.page, [h.id]);
  // 006: một bài thi đang mở cho lớp của HV
  const now = new Date((await api(g.page, 'POST', '/api/dev/clock', { advanceMs: 0 })).now);
  const opensAt = new Date(Math.floor(now.getTime() / 60_000) * 60_000);
  const closesAt = new Date(opensAt.getTime() + 60 * 60_000);
  const content = { instructions: '', stepId: null, questions: [{ id: `q${uid()}`, type: 'mcq', prompt: '你好?', image: null, explanation: '', multi: false, points: 1, options: [{ id: `o${uid()}`, text: 'Xin chào', image: null, correct: true }, { id: `o${uid()}`, text: 'Tạm biệt', image: null, correct: false }] }] };
  const name = `Bài thi QA ${uid()}`;
  const d = await api(g.page, 'POST', '/api/exams', { name, content, classIds: [cls.id], opensAt: null, durationMin: null, closesAt: null });
  await api(g.page, 'POST', `/api/exams/${d.id}/schedule`, { expectedVersion: d.version, name, content, classIds: [cls.id], opensAt: opensAt.toISOString(), durationMin: 45, closesAt: closesAt.toISOString() });
  const seen: Record<string, number> = {};
  const page = h.page;
  // 1. S23
  await start3d(page);
  seen.S23 = await cart(page).count();
  await evidence(page, 'TC-171', 'S23');
  await page.clock.resume();
  // 2. S08
  await page.goto('/hv/bai-thi');
  await page.locator('article', { has: page.getByRole('heading', { name }) }).getByRole('button', { name: 'Vào thi' }).click();
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(page.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible({ timeout: 20_000 });
  seen.S08 = await cart(page).count();
  await evidence(page, 'TC-171', 'S08');
  // 3. S24, 4. A05
  await page.goto(S24);
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible({ timeout: 20_000 });
  seen.S24 = await cart(page).count();
  await page.goto('/khong-tim-thay');
  await page.waitForLoadState('networkidle');
  seen.A05 = await cart(page).count();
  // 5. GV
  for (const [id, p] of [['T01', '/gv'], ['T28', T28]]) {
    await g.page.goto(p!);
    await g.page.waitForLoadState('networkidle');
    seen[id!] = await cart(g.page).count();
  }
  // 6. khách
  const anon = await newPage(browser);
  for (const [id, p] of [['A01', '/dang-nhap'], ['A02', '/dang-ky'], ['A03', '/quen-mat-khau']]) {
    await anon.page.goto(p!);
    await anon.page.waitForLoadState('networkidle');
    seen[id!] = await cart(anon.page).count();
  }
  console.log(JSON.stringify(seen));
  for (const [k, n] of Object.entries(seen)) expect(n, k).toBe(0);
});
