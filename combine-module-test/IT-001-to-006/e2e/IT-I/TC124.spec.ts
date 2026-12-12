/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import {
  HOUR,
  ORIGIN,
  S07,
  api,
  card,
  clockTo,
  doExamOnScreen,
  doSetOnScreen,
  ensureGv,
  gvPage,
  hvPage,
  openRankingTab,
  openS09,
  seedHv,
  shot,
  smokeData,
  tableRows,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC124 [003:AC-24.1] [003:AC-25.1] [005:AC-14.1] [005:AC-23.3] [006:AC-13.3] [008:AC-2.5] [008:AC-2.8] [008:AC-6.3] Smoke theo thời gian: thư nhắc 08:00 → "Làm bài ngay" → S05 nộp → thi S08 → qua Hạn nộp và Giờ đóng → HV không làm có 0, S09/T04 cập nhật', async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const { page: gv } = await gvPage(browser);
  // Precondition: data through the real modules on 30/10/2026 (created at the current server time of 30/10 — the clock is
  // never moved backwards: Mongoose createdAt is wall-clock, so a backward move would make members look added later).
  const ids = await seedHv(gv);
  const d = await smokeData(gv, {
    tag: 'I04',
    students: [ids.hv1, ids.hv2],
    deadline: '2026-10-31',
    opensAt: vn('2026-10-31', '09:00'),
    closesAt: vn('2026-10-31', '10:00'),
  });
  const hv1 = (await hvPage(browser, ids.hv1)).page;
  const hv2 = (await hvPage(browser, ids.hv2)).page;

  // 1. 31/10/2026 08:00:30. 2. Reminder run.
  await clockTo(gv, vn('2026-10-31', '08:00:30'));
  await ensureGv(gv);
  const run = await gv.request.post('/api/dev/classes/reminders/run', {
    data: { reset: true },
    headers: { Origin: ORIGIN },
  });
  expect(run.status(), await run.text()).toBeLessThan(300);

  // 3. One reminder each; hv1 opens "Làm bài ngay".
  const SUBJECT = '[SAT] Hôm nay là hạn nộp bài tập – Lớp HSK1-I04 Sáng';
  let link = '';
  for (const email of ['hv1@sat.dev', 'hv2@sat.dev']) {
    const mails = (
      await api<any>(
        gv,
        'GET',
        `/api/dev/outbox?to=${encodeURIComponent(email)}&tag=deadline_reminder`,
      )
    ).emails as any[];
    const mine = mails.filter((m) => m.subject === SUBJECT);
    expect(mine, `${email} reminders`).toHaveLength(1);
    expect(mails, `${email}: no other reminder`).toHaveLength(1);
    expect(`${mine[0].text}\n${mine[0].html}`).toContain('Bộ 1 · Chào hỏi');
    if (email === 'hv1@sat.dev') {
      const href =
        /href="([^"]+)"[^>]*>\s*Làm bài ngay/.exec(mine[0].html ?? '')?.[1] ??
        /Làm bài ngay[^\n]*?(https?:\/\/\S+|\/hv\/\S+)/.exec(mine[0].text ?? '')?.[1];
      expect(href, 'link "Làm bài ngay"').toBeTruthy();
      link = href!.replace(/^https?:\/\/[^/]+/, '');
    }
  }
  await hv1.goto(link);
  await expect(hv1).toHaveURL(new RegExp(`/hv/lop/${d.cls.id}/bai-tap/${d.set}`));
  await expect(hv1.getByRole('heading', { name: /Bộ 1 · Chào hỏi/ }).first()).toBeVisible();
  await expect(hv1.getByText('Hạn hôm nay').first()).toBeVisible();
  await shot(hv1, 'TC124', 3);

  // 4. S05 "Bắt đầu làm", A A A A, "Nộp bài" ×2.
  await hv1.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await doSetOnScreen(hv1, ['A', 'A', 'A', 'A']);
  await expect(hv1.getByText('10 / 10 điểm (100%)')).toBeVisible();
  await expect(hv1.getByText('Nộp muộn')).toHaveCount(0);
  await shot(hv1, 'TC124', 4);

  // 5. +1 h (09:00:30): S07 "Vào thi" → "Bắt đầu làm bài", A A B B, "Nộp bài" ×2.
  await api(gv, 'POST', '/api/dev/clock', { advanceMs: HOUR });
  await hv1.goto(S07);
  await card(hv1, 'Kiểm tra giữa kỳ HSK1 IT-I04').getByRole('button', { name: 'Vào thi' }).click();
  await hv1.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await doExamOnScreen(hv1, ['A', 'A', 'B', 'B']);
  await expect(hv1.getByLabel('70/100')).toBeVisible();
  await shot(hv1, 'TC124', 5);

  // 6. 01/11/2026 00:00:15.
  await clockTo(gv, vn('2026-11-01', '00:00:15'));

  // 7. hv2 "Điểm của tôi"; hv1 "Xếp hạng"; GV T04 tab "Xếp hạng".
  await openS09(hv2);
  await hv2.getByRole('radio', { name: 'Điểm của tôi' }).click();
  const setRow = hv2.locator('.rk-row', {
    has: hv2.locator('.rk-row__title', { hasText: 'Bộ 1 · Chào hỏi' }),
  });
  await expect(setRow).toContainText('Quá hạn');
  await expect(setRow).toContainText('0/100');
  const examRow = hv2.locator('.rk-row', {
    has: hv2.locator('.rk-row__title', { hasText: 'Kiểm tra giữa kỳ HSK1 IT-I04' }),
  });
  await expect(examRow).toContainText('Không làm bài');
  await expect(examRow).toContainText('0/100');
  await shot(hv2, 'TC124', '7-hv2a');
  // 008 AC-7.3 puts this message on the "Vị trí của tôi" line of the "Xếp hạng" view.
  await hv2.getByRole('radio', { name: 'Xếp hạng' }).click();
  await expect(hv2.getByText('Bạn chưa có hạng. Hoàn thành bài tập để nhận điểm xếp hạng.')).toBeVisible();
  await shot(hv2, 'TC124', '7-hv2');

  await openS09(hv1);
  await expect(hv1.locator('.rk-pod')).toHaveCount(1);
  await expect(hv1.locator('.rk-lrow')).toHaveCount(0);
  await expect(hv1.locator('.rk-pod--1 .rk-pod__name')).toContainText('Học viên Một');
  await expect(hv1.locator('.rk-pod--1 .rk-pod__pts')).toContainText('79,0');
  await expect(hv1.locator('.rk-pod--1 .rk-no__medal')).toHaveText('Vàng');
  await expect(hv1.getByRole('link', { name: 'Vị trí của tôi' })).toContainText('Hạng 1/2');
  await shot(hv1, 'TC124', '7-hv1');

  await ensureGv(gv);
  await openRankingTab(gv, d.cls.id);
  const rows = await tableRows(gv);
  expect(rows.map((r) => [r.name, r.avgEx, r.avgExam, r.score, r.rank])).toEqual([
    ['Học viên Một', '100,0', '70,0', '79,0', '1'],
    ['Học viên Hai', '0,0', '0,0', '0,0', '—'],
  ]);
  await shot(gv, 'TC124', '7-gv');
});
