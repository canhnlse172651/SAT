import { expect, test } from '@playwright/test';
import {
  S01,
  T04,
  T16,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  scheduledExam,
  seedIds,
  setDeadline,
  shot,
  submitSet,
  useCleanup,
} from './helpers';

useCleanup();

test('TC081 [001:AC-16.3] [005:AC-20.5] [003:AC-14.6] HV mở đường dẫn màn GV T04 / T14 / T16 của lớp mình → bị đưa về S01, không thấy dữ liệu', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'G11');
  const cls = await newClass(gv, g.cur, [ids.hv1, ids.hv2], 'Lớp HSK1-G11 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  await submitSet(await hvPage(browser, ids.hv2), cls.id, g.set, g.content, ['Xin chào', 'Cảm ơn']);
  const ex = await scheduledExam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-G11',
    classIds: [cls.id],
    opensAt: '2026-10-31T09:00:00',
    dur: 45,
    closesAt: '2026-10-31T11:00:00',
  });
  const hv = await hvPage(browser, ids.hv1);

  // 1. T04.
  await hv.goto(T04(cls.id));
  await expect(hv).toHaveURL(new RegExp(`${S01}$`));
  await expect(hv).toHaveTitle(/Lớp của tôi/);
  for (const t of [/^Học viên$/, /^Nội dung$/, /Hạn nộp/, /Sĩ số/])
    await expect(hv.getByText(t)).toHaveCount(0);
  await shot(hv, 'TC081', 1);

  // 2. T14 of hv2's submission.
  await hv.goto(`/gv/bai-nop?lop=${cls.id}&hv=${ids.hv2}&bo=${g.set}`);
  await expect(hv).toHaveURL(new RegExp(`${S01}$`));
  await expect(hv.getByText('Học viên Hai')).toHaveCount(0);
  await expect(hv.getByText(/điểm \(|Câu trả lời/)).toHaveCount(0);
  await shot(hv, 'TC081', 2);

  // 3. T16.
  await hv.goto(T16(ex.id, cls.id));
  await expect(hv).toHaveURL(new RegExp(`${S01}$`));
  await expect(hv.getByText(/Không làm bài|Đã nộp|Điểm trung bình/)).toHaveCount(0);
  await shot(hv, 'TC081', 3);
});
