import { expect, test } from '@playwright/test';
import {
  addMembers,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  outbox,
  shot,
  student,
} from './helpers';

test('TC013 [001:AC-18.2] [001:AC-18.4] [003:AC-8.7] [003:AC-20.3] [003:AC-8.9] [008:AC-10.1] HV "Gửi email thất bại" (bounce) trong lớp vẫn tính sĩ số nhưng không hiện ở Thành viên S02 và tab Xếp hạng; sửa email + "Gửi lại" → hiện với bạn cùng lớp', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B3');
  const [h1, h2] = [await hvId(lan, 1), await hvId(lan, 2)];
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B3 Sáng',
      curriculumId: g.id,
      studentIds: [h1, h2],
      startDate: '2026-10-20',
    })
  ).id;
  const an = await student(lan, 'Phạm An', 'j.pham.an@bounce.invalid');
  await addMembers(lan, L, [an.id]);

  // 1. Kích hoạt → bounce.
  await lan.goto('/gv/hoc-vien');
  await lan.getByRole('button', { name: 'Kích hoạt Phạm An' }).click();
  await lan.waitForTimeout(5000);
  await lan.reload();
  const row = () => lan.getByRole('row').filter({ hasText: 'Phạm An' });
  await expect
    .poll(async () => row().innerText(), { timeout: 30_000 })
    .toContain('Gửi email thất bại');
  await expect
    .soft(row())
    .toContainText('Địa chỉ email không nhận được thư. Hãy kiểm tra lại email.');
  await expect.soft(row().getByRole('button', { name: 'Gửi lại Phạm An' })).toBeVisible();
  await expect
    .soft(lan.getByText('Có 1 học viên gửi email thất bại.', { exact: true }))
    .toBeVisible();
  await shot(lan, 'TC013', 1);

  // 2. T04 tab Học viên.
  await lan.goto(`/gv/lop-hoc/${L}?tab=hoc-vien`);
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'Phạm An' }))
    .toContainText('Gửi email thất bại');
  await expect
    .soft(lan.getByRole('tabpanel').getByText('Sĩ số 3/100', { exact: true }))
    .toBeVisible();
  await shot(lan, 'TC013', 2);

  // 3. hv1 → S02 → Thành viên.
  const { page: hv } = await hvPage(browser, h1);
  await hv.goto(`/hv/lop/${L}`);
  await hv.getByRole('button', { name: /Thành viên/ }).click();
  await expect.soft(hv.getByRole('heading', { name: 'Thành viên (2)' })).toBeVisible();
  const items = hv.locator('section[aria-labelledby="s02-members"] ul.hv-list > li');
  await expect.soft(items).toHaveCount(2);
  await expect.soft(items.nth(0)).toContainText('Học viên Một');
  await expect.soft(items.nth(0)).toContainText('Bạn');
  await expect.soft(items.nth(1)).toContainText('Học viên Hai');
  await expect.soft(hv.getByText('Phạm An')).toHaveCount(0);
  await shot(hv, 'TC013', 3);

  // 4. T04 tab Xếp hạng.
  await lan.goto(`/gv/lop-hoc/${L}?tab=xep-hang`);
  await expect(lan.getByRole('row').filter({ hasText: 'Học viên Một' })).toBeVisible();
  await expect.soft(lan.getByRole('row').filter({ hasText: 'Phạm An' })).toHaveCount(0);
  await shot(lan, 'TC013', 4);

  // 5. Sửa email, Gửi lại.
  await lan.goto('/gv/hoc-vien');
  await lan.getByRole('button', { name: 'Sửa Phạm An' }).click();
  const edit = lan.getByRole('dialog');
  await edit.getByLabel('Email').fill('b.pham.an@sat.dev');
  await edit.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(edit).toBeHidden();
  await lan.getByRole('button', { name: 'Gửi lại Phạm An' }).click();
  const confirm = lan.getByRole('alertdialog');
  if (await confirm.isVisible().catch(() => false))
    await confirm.getByRole('button').last().click();
  const statuses: string[] = [];
  await expect
    .poll(
      async () => {
        const t = await row().innerText();
        statuses.push(
          t.includes('Đang gửi email')
            ? 'sending'
            : t.includes('Đã kích hoạt')
              ? 'active'
              : 'other',
        );
        return t;
      },
      { timeout: 30_000, intervals: [200] },
    )
    .toContain('Đã kích hoạt');
  test.info().annotations.push({ type: 'statuses', description: statuses.join(',') });
  const mails = await outbox(lan, 'b.pham.an@sat.dev', 'activation');
  expect.soft(mails.length).toBeGreaterThan(0);
  await shot(lan, 'TC013', 5);

  // 6. hv1 Thành viên (3), Xếp hạng has Phạm An.
  await hv.reload();
  await expect.soft(hv.getByRole('heading', { name: 'Thành viên (3)' })).toBeVisible();
  await expect.soft(hv.getByText('Phạm An').first()).toBeVisible();
  await shot(hv, 'TC013', '6a');
  await lan.goto(`/gv/lop-hoc/${L}?tab=xep-hang`);
  await expect.soft(lan.getByRole('row').filter({ hasText: 'Phạm An' })).toHaveCount(1);
  await shot(lan, 'TC013', '6b');
});
