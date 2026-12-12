import { expect, test } from '@playwright/test';
import { DESKTOP, S05, classWithSet, closeOpened, evidence, gvPage, hvPage, serveNewRelease, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-7.2] TC-043 S05 in progress when a new release arrives: no reload, no "new version" banner, answer kept for 60 s, submit works', async ({ browser }) => {
  test.setTimeout(150_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const h = await hvPage(browser, {}, data.students[0]);
  await h.page.goto('/hv');
  await waitSw(h.page);
  // S05 đang làm, đã chọn đáp án
  await h.page.goto(S05(data.cls, data.sets[0]!));
  await h.page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  const a1 = h.page.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio', { name: /xin chào/ });
  await a1.check();
  await h.page.evaluate(() => ((window as any).__qaSameDocument = true));
  let navigations = 0;
  h.page.on('framenavigated', (f) => {
    if (f === h.page.mainFrame()) navigations++;
  });
  // 1. Thay bản build trên máy chủ mà không tải lại trang (and the browser checks the worker for updates)
  await serveNewRelease(h.ctx);
  await h.page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update().catch(() => undefined));
  // 2. Đợi 60 s, tiếp tục làm
  await h.page.waitForTimeout(60_000);
  expect(navigations, 'the page never reloaded').toBe(0);
  expect(await h.page.evaluate(() => (window as any).__qaSameDocument)).toBe(true);
  await expect(h.page.getByText(/phiên bản mới|Tải lại/i)).toHaveCount(0);
  await expect(a1).toBeChecked();
  await h.page.getByRole('region', { name: 'Câu 2', exact: true }).getByRole('radio', { name: /cảm ơn/ }).check();
  await h.page.getByRole('button', { name: 'Nộp bài', exact: true }).first().click();
  await h.page.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(h.page).toHaveURL(new RegExp(`${S05(data.cls, data.sets[0]!)}/ket-qua$`), { timeout: 10_000 });
  await expect(h.page.getByText(/điểm \(100%\)$/)).toBeVisible();
  await evidence(h.page, 'TC-043', 1);
});
