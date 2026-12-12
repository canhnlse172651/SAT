import { expect, test } from '@playwright/test';
import { hvPage, lanPage, setupA, shot } from './helpers';

test('TC005 [001:AC-16.3] [002:AC-17.3] [005:AC-20.5] [005:AC-21.2] HV của Cô Lan mở các màn hình GV của 002/003/005/006/008/001 (T02, T04 tab Xếp hạng, T05, T06, T09, T10, T22, T11, T14) → luôn về S01, không lộ dữ liệu', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const { G, B, S, E, H, L } = await setupA(lan, browser);
  const { page: hv } = await hvPage(browser, H);

  const toS01 = async (path: string, n: string, hidden: string[]) => {
    await hv.goto(path);
    await expect.soft(hv).toHaveURL(/\/hv$/, { timeout: 10_000 });
    await expect.soft(hv.getByRole('heading', { name: 'Lớp của tôi' })).toBeVisible();
    await expect.soft(hv.getByRole('link', { name: /Lớp HSK1-A Sáng/ })).toBeVisible();
    await expect.soft(hv.getByRole('link', { name: 'Học viên', exact: true })).toHaveCount(0); // no GV sidebar
    const text = await hv.locator('body').innerText();
    for (const h of hidden) expect.soft(text, `${path} shows "${h}"`).not.toContain(h);
    await shot(hv, 'TC005', n);
  };
  // 1. T02.
  await toS01('/gv/lop-hoc', '1', ['Danh sách lớp', 'Sĩ số']);
  // 2. T04 tab Xếp hạng.
  await toS01(`/gv/lop-hoc/${L}?tab=xep-hang`, '2', ['Học viên Hai', 'Điểm xếp hạng']);
  // 3. T05 / T06.
  await toS01('/gv/giao-trinh', '3a', ['Dùng bởi']);
  await toS01(`/gv/giao-trinh/${G}`, '3b', ['Dùng bởi', 'Lớp sử dụng']);
  // 4. T09.
  await toS01(`/gv/giao-trinh/${G}/bai/${B}/thu-cong`, '4', [
    'Bộ 1 · Chào hỏi',
    'Xin chào',
    '你好 nghĩa là gì?',
  ]);
  // 5. T10 / T22.
  await toS01('/gv/bai-thi', '5a', ['Kiểm tra giữa kỳ HSK1 IT-A']);
  await toS01(`/gv/bai-thi/${E}`, '5b', ['Kiểm tra giữa kỳ HSK1 IT-A', '你好 nghĩa là gì?']);
  // 6. T11 / T14.
  await toS01('/gv/hoc-vien', '6a', ['hv2@sat.dev', 'hv3@sat.dev', 'Đã kích hoạt']);
  await toS01(`/gv/bai-nop?lop=${L}&hv=${H}&bo=${S}`, '6b', ['Xin chào', 'Bộ 1 · Chào hỏi']);
});
