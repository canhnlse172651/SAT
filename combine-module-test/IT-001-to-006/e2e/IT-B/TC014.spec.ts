import { expect, test } from '@playwright/test';
import {
  REFUSED,
  api,
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  onlyInClasses,
  setDeadline,
  shot,
} from './helpers';

test('TC014 [003:AC-8.5] [003:AC-14.5] [005:AC-21.9] [001:AC-11.1] Gỡ HV khỏi lớp ở T04 → T11 "Số lớp" giảm; HV đang mở S11 / S05 / S02 cũ bị từ chối "Bạn không thuộc lớp này hoặc lớp không còn tồn tại" và về S01; lớp còn lại giữ nguyên', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B4');
  const h2 = await hvId(lan, 2);
  const B4 = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B4 Sáng',
      curriculumId: g.id,
      studentIds: [h2],
      startDate: '2026-10-20',
    })
  ).id;
  const B4b = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B4b Sáng',
      curriculumId: g.id,
      studentIds: [h2],
      startDate: '2026-10-20',
    })
  ).id;
  const lesson = g.lessons[0]!.id;
  const set = g.lessons[0]!.sets[0]!;
  await setDeadline(lan, B4, set, '2026-10-31');
  // Precondition "T11: hv2 Số lớp 2": hv2 belongs to these two classes only.
  await onlyInClasses(lan, browser, h2, [B4, B4b]);
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('hv2@sat.dev');
  await expect(
    lan.getByRole('row').filter({ hasText: 'hv2@sat.dev' }).locator('td.r.num'),
  ).toHaveText('2');

  const { page: tab1, ctx } = await hvPage(browser, h2);
  await tab1.goto(`/hv/lop/${B4}/bai/${lesson}`);
  await expect(tab1.getByRole('heading', { name: 'Bài 1 · 你好' })).toBeVisible();
  const tab2 = await ctx.newPage();
  await tab2.goto(`/hv/lop/${B4}/bai-tap/${set}`);
  await expect(tab2.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();

  // 1. Gỡ khỏi lớp.
  await lan.goto(`/gv/lop-hoc/${B4}?tab=hoc-vien`);
  await expect(lan.getByRole('tabpanel').getByText('Sĩ số 1/100', { exact: true })).toBeVisible();
  await lan.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Hai' }).click();
  await expect
    .soft(
      lan.getByText(
        'Gỡ Học viên Hai khỏi lớp Lớp HSK1-B4 Sáng? Học viên sẽ không còn thấy lớp này.',
        { exact: true },
      ),
    )
    .toBeVisible();
  await shot(lan, 'TC014', '1a');
  await lan.getByRole('alertdialog').getByRole('button', { name: 'Gỡ khỏi lớp' }).click();
  await expect.soft(lan.getByRole('row').filter({ hasText: 'Học viên Hai' })).toHaveCount(0);
  await expect
    .soft(lan.getByRole('tabpanel').getByText('Sĩ số 0/100', { exact: true }))
    .toBeVisible();
  await shot(lan, 'TC014', '1b');

  // 2. T11 Số lớp = 1.
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('hv2@sat.dev');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'hv2@sat.dev' }).locator('td.r.num'))
    .toHaveText('1');
  await shot(lan, 'TC014', 2);

  // 3. Tab 1 reloads S11.
  await tab1.reload();
  await expect.soft(tab1.getByText(REFUSED).first()).toBeVisible();
  await expect.soft(tab1).toHaveURL(/\/hv$/);
  await shot(tab1, 'TC014', 3);

  // 4. Tab 2 "Bắt đầu làm".
  await tab2.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect.soft(tab2.getByText(REFUSED).first()).toBeVisible();
  await expect.soft(tab2).toHaveURL(/\/hv$/);
  await shot(tab2, 'TC014', 4);
  const subs = await api(lan, 'GET', `/exercises/classes/${B4}/sets/${set}/submissions`);
  test
    .info()
    .annotations.push({ type: 'submissions', description: JSON.stringify(subs).slice(0, 400) });
  expect
    .soft(JSON.stringify(subs))
    .not.toMatch(new RegExp(`"${h2}"[^}]*"(doing|submitted|inProgress)"`));

  // 5. Saved S02 link.
  await tab1.goto(`/hv/lop/${B4}`);
  await expect.soft(tab1.getByText(REFUSED).first()).toBeVisible();
  await expect.soft(tab1).toHaveURL(/\/hv$/);
  await shot(tab1, 'TC014', 5);

  // 6. S01: only B4b among this TC's classes.
  await tab1.goto('/hv');
  await expect.soft(tab1.getByRole('link', { name: /Lớp HSK1-B4b Sáng/ })).toBeVisible();
  await expect.soft(tab1.getByRole('link', { name: /Lớp HSK1-B4 Sáng/ })).toHaveCount(0);
  await expect.soft(tab1.getByRole('link', { name: /Lớp HSK1-/ })).toHaveCount(1);
  await shot(tab1, 'TC014', 6);
});
