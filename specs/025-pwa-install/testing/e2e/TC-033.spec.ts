import { expect, test } from '@playwright/test';
import { contentOf, scheduledExam, startOnScreen } from '../../../006-exams/testing/e2e/helpers';
import { DESKTOP, classWithSet, closeOpened, evidence, gvPage, hvPage, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.7] TC-033 S08 exam in progress, network lost while answering: S08 stays and keeps / resends the answer as 006, never "Không có kết nối mạng"', async ({ browser }) => {
  test.setTimeout(120_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const exam = await scheduledExam(g.page, { classIds: [data.cls], dur: 45, closeAfter: 120 });
  const h = await hvPage(browser, {}, data.students[0]);
  await h.page.goto('/hv');
  await waitSw(h.page);
  // Đang làm bài thi S08
  await startOnScreen(h.page, exam.name);
  const url = h.page.url();
  // 1. setOffline(true), chọn một đáp án
  await h.ctx.setOffline(true);
  const choice = h.page.getByRole('radio', { name: /Xin chào/ });
  await choice.check();
  await h.page.waitForTimeout(4000);
  await expect(h.page.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await expect(offlineHeading(h.page)).toHaveCount(0);
  await expect(choice).toBeChecked();
  await evidence(h.page, 'TC-033', 1);
  // 2. setOffline(false) — the answer is resent (PUT …/attempt answered 200 with the chosen option)
  const content = await contentOf(g.page, exam.id);
  const q1 = content.questions[0];
  const right = q1.options.find((o: any) => o.correct).id as string;
  const resent = h.page.waitForResponse(
    (r) =>
      r.request().method() === 'PUT' &&
      r.url().endsWith(`/api/learn/exams/${exam.id}/attempt`) &&
      r.status() === 200 &&
      (r.request().postData() ?? '').includes(right),
    { timeout: 20_000 },
  );
  await h.ctx.setOffline(false);
  await resent;
  await h.page.waitForTimeout(2000);
  expect(h.page.url()).toBe(url);
  await expect(h.page.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await expect(offlineHeading(h.page)).toHaveCount(0);
  await expect(choice).toBeChecked();
  await expect(h.page.getByRole('status').filter({ hasText: /^Đã lưu lúc/ })).toBeVisible();
  await evidence(h.page, 'TC-033', 2);
});
