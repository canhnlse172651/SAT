import { expect, test, type Page } from '@playwright/test';
import { ensureCurriculum, lanPage, shot, wizardStep1 } from './helpers';

const NAME = 'HSK1 Giao tiếp IT-C1';

async function toStep3(page: Page, cls: string, day: string, students: string[]) {
  await wizardStep1(page, cls, day);
  for (const s of students) {
    await page.getByLabel('Tìm học viên').fill(s);
    await page
      .getByRole('group', { name: 'Học viên trong workspace' })
      .getByRole('checkbox', { name: s })
      .check();
  }
  await page.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await page.getByLabel('Tìm giáo trình').fill(NAME);
  return page.getByRole('radio', { name: new RegExp(NAME) });
}

test('TC019 [002:AC-3.1] [002:AC-4.1] [002:AC-4.3] [002:AC-4.4] [003:AC-4.1] [003:AC-5.3] Tạo lớp với giáo trình → T05/T06 "Dùng bởi 1 lớp", "Lớp sử dụng" có lớp và trạng thái; lớp thứ hai → "Dùng bởi 2 lớp"; bước 3 T03 hiện cùng số; liên kết tới T04 tab Nội dung', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, NAME, [{ name: 'Bài 1 · 你好', steps: ['Chào hỏi'] }]);
  const t05Card = () => lan.locator('li.cur-tile').filter({ has: lan.getByRole('link', { name: new RegExp(NAME) }) }).first();
  const usedPop = async (n: number) => {
    await lan.goto(`/gv/giao-trinh/${g.id}`);
    const btn = lan.getByRole('button', { name: `Dùng bởi ${n} lớp` });
    await expect.soft(btn).toBeVisible();
    await btn.click();
    return lan.getByRole('dialog', { name: 'Lớp sử dụng' });
  };

  // 1. T05 / T06 "Dùng bởi 0 lớp".
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill(NAME);
  await expect.soft(t05Card()).toContainText('Dùng bởi 0 lớp');
  await shot(lan, 'TC019', '1a');
  const pop0 = await usedPop(0);
  await expect.soft(pop0.getByText('Chưa có lớp nào.')).toBeVisible();
  await shot(lan, 'TC019', '1b');

  // 2. First class.
  const r1 = await toStep3(lan, 'Lớp HSK1-C1 Sáng', '2026-10-20', ['Học viên Một']);
  await expect.soft(r1).toContainText('Dùng bởi 0 lớp');
  await expect.soft(r1).toContainText('1 bài đã xuất bản');
  await shot(lan, 'TC019', '2a');
  await r1.click();
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect.soft(lan.getByText('Đã tạo lớp «Lớp HSK1-C1 Sáng»', { exact: true })).toBeVisible();
  await expect.soft(lan).toHaveURL(/\/gv\/lop-hoc\/[0-9a-f]{24}$/);
  await shot(lan, 'TC019', '2b');

  // 3. T05 / T06 "Dùng bởi 1 lớp".
  await lan.goto('/gv/giao-trinh');
  await lan.getByLabel('Tìm giáo trình').fill(NAME);
  await expect.soft(t05Card()).toContainText('Dùng bởi 1 lớp');
  const pop1 = await usedPop(1);
  const l1 = pop1.getByRole('link', { name: /Lớp HSK1-C1 Sáng/ });
  await expect.soft(l1).toContainText('Đang học');
  await expect.soft(l1).toContainText('20/10/2026');
  await shot(lan, 'TC019', 3);
  await lan.keyboard.press('Escape');
  await expect
    .soft(
      lan.getByText(
        'Giáo trình đang được dùng bởi 1 lớp. Thay đổi với nội dung đã xuất bản sẽ hiển thị ngay cho học viên các lớp này.',
      ),
    )
    .toBeVisible();

  // 4. Second class.
  const r2 = await toStep3(lan, 'Lớp HSK1-C1b Sáng', '2026-11-15', []);
  await expect.soft(r2).toContainText('Dùng bởi 1 lớp');
  await shot(lan, 'TC019', 4);
  await r2.click();
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect.soft(lan.getByText('Đã tạo lớp «Lớp HSK1-C1b Sáng»', { exact: true })).toBeVisible();
  await expect(lan).toHaveURL(/\/gv\/lop-hoc\/[0-9a-f]{24}$/);
  const c1b = lan.url().split('/').pop()!;

  // 5. T06 "Dùng bởi 2 lớp" → open C1b.
  const pop2 = await usedPop(2);
  const l2 = pop2.getByRole('link', { name: /Lớp HSK1-C1b Sáng/ });
  await expect.soft(l2).toContainText('Sắp bắt đầu');
  await expect.soft(l2).toContainText('15/11/2026');
  await shot(lan, 'TC019', '5a');
  await l2.click();
  await expect.soft(lan).toHaveURL(new RegExp(`/gv/lop-hoc/${c1b}\\?tab=noi-dung$`));
  await expect
    .soft(lan.getByRole('tab', { name: 'Nội dung' }))
    .toHaveAttribute('aria-selected', 'true');
  await shot(lan, 'TC019', '5b');
});
