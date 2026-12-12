import { expect, test } from '@playwright/test';
import {
  S07,
  T04,
  T16,
  card,
  clockTo,
  curriculum,
  ensureGv,
  gvPage,
  hvPage,
  newClass,
  scheduledExam,
  seedHv,
  shot,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC090 [006:AC-13.3] [006:AC-15.2] [006:AC-14.5] [006:AC-14.4] [003:AC-8.3] Sau giờ đóng: HV là thành viên lúc đóng nhưng không làm → "Không làm bài · 0/100"; HV được thêm vào lớp sau giờ đóng → "Vào lớp sau khi bài thi đóng", S08 "Bài thi đã đóng."', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H09');
  const sang = await newClass(gv, 'Lớp HSK1-H09 Sáng', cur, [ids.hv1]);
  await newClass(gv, 'Lớp HSK1-H09 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H09';
  const ex = await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 11:00:30 — T16 of class Sáng.
  await clockTo(gv, vn('2026-10-31', '11:00:30'));
  await ensureGv(gv);
  await gv.goto(T16(ex.id, sang.id));
  const mot = gv.locator('tbody tr', { hasText: 'Học viên Một' });
  await expect(mot).toContainText('Không làm bài · 0/100');
  const counts = gv.getByLabel('Số liệu của lớp');
  await expect(counts.locator('.xm-count', { hasText: 'Không làm bài' })).toContainText('1');
  await shot(gv, 'TC090', 1);

  // 2. T04 → tab Học viên → "Thêm học viên" → "Học viên Hai" → "Thêm (1)".
  await gv.goto(T04(sang.id));
  await gv.getByRole('tab', { name: /Học viên/ }).click();
  await gv.getByRole('tabpanel').getByRole('button', { name: 'Thêm học viên' }).click();
  const dlg = gv.getByRole('dialog', { name: 'Thêm học viên' });
  await dlg
    .getByRole('group', { name: 'Học viên trong workspace' })
    .getByRole('checkbox', { name: 'Học viên Hai' })
    .check();
  await dlg.getByRole('button', { name: 'Thêm (1)' }).click();
  await expect(gv.getByText('Đã thêm 1 học viên vào lớp', { exact: true })).toBeVisible();
  await shot(gv, 'TC090', 2);

  // 3. T16 again.
  await gv.goto(T16(ex.id, sang.id));
  const hai = gv.locator('tbody tr', { hasText: 'Học viên Hai' });
  await expect(hai).toContainText('Vào lớp sau khi bài thi đóng');
  await expect(hai).not.toContainText('Không làm bài');
  await expect(mot).toContainText('Không làm bài · 0/100');
  await shot(gv, 'TC090', 3);

  // 4. hv2: S07, then the exam row.
  const hv2 = (await hvPage(browser, ids.hv2)).page;
  await hv2.goto(S07);
  const row = card(hv2, NAME);
  await expect(row.locator('.xm-row__state')).toHaveText('Đã đóng');
  await expect(row).not.toContainText('Không làm bài');
  await shot(hv2, 'TC090', '4a');
  await row.getByRole('link', { name: NAME }).click();
  await expect(hv2.getByText('Bài thi đã đóng.')).toBeVisible();
  await expect(hv2.locator('.xm-score')).toHaveCount(0);
  await expect(hv2.getByText('你好?')).toHaveCount(0);
  await expect(hv2.getByText('Đáp án đúng:')).toHaveCount(0);
  await shot(hv2, 'TC090', 4);

  // 5. hv1: S07 → "Xem kết quả".
  const hv1 = (await hvPage(browser, ids.hv1)).page;
  await hv1.goto(S07);
  await card(hv1, NAME).getByRole('button', { name: 'Xem kết quả' }).click();
  await expect(hv1.getByText('Bạn đã không làm bài thi này.')).toBeVisible();
  await expect(hv1.locator('.xm-score')).toHaveText('0/100');
  await shot(hv1, 'TC090', 5);
});
