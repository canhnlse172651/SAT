import { expect, test } from '@playwright/test';
import {
  B1,
  T04,
  T11,
  api,
  apiSubmitSet,
  boardRows,
  curriculum,
  gvAt,
  hvPage,
  itHooks,
  newClass,
  newStudent,
  openRankingTab,
  openS09,
  pin,
  rankingSeg,
  refresh,
  resetClock,
  seeded,
  setDeadline,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC110 [008:AC-10.1] [008:AC-7.2] [008:AC-5.1] [008:AC-5.4] [008:AC-9.1] [003:AC-8.5] [003:AC-8.7] [003:AC-8.9] [001:AC-12.2] Trạng thái tài khoản/thành viên quyết định dòng trên bảng: chưa kích hoạt / thất bại không có; "Đã khóa" giữ hạng; bị gỡ biến mất', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const minh = await newStudent(gv, 'Trần Minh', 'j.tran.minh@sat.dev');
  const an = await newStudent(gv, 'Phạm An', 'reject@sat.invalid', { activate: true });
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J15', [{ name: B1.name, sets: B1.sets }]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J15 Sáng', cur.cur, [
    ids.hv1,
    ids.hv2,
    ids.hv3,
    minh,
    an,
  ]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');
  const hv1 = await hvPage(browser, ids.hv1);
  await apiSubmitSet(hv1, cls, s1, 'AAAB'); // 9
  await apiSubmitSet(await hvPage(browser, ids.hv2), cls, s1, 'ABAA'); // 8
  await apiSubmitSet(await hvPage(browser, ids.hv3), cls, s1, 'ABAB'); // 7

  try {
    // 1. T04 tab "Học viên".
    await gv.goto(T04(cls, 'hoc-vien'));
    const panel = gv.getByRole('tabpanel');
    const member = (name: string) => panel.getByRole('row').filter({ hasText: name });
    for (const n of ['Học viên Một', 'Học viên Hai', 'Học viên Ba'])
      await expect(member(n)).toContainText('Đã kích hoạt');
    await expect(member('Trần Minh')).toContainText('Chưa kích hoạt');
    await expect(member('Phạm An')).toContainText('Gửi email thất bại');
    await expect(panel.getByText('Sĩ số 5/100', { exact: true })).toBeVisible();
    await shot(gv, 'TC110', 1);

    // 2. Tab "Xếp hạng".
    await gv.getByRole('tab', { name: 'Xếp hạng' }).click();
    await expect(gv.locator('[data-screen="T04-xep-hang"]')).toBeVisible();
    await expect(gv.getByRole('button', { name: 'Làm mới' })).toBeEnabled();
    expect((await tableRows(gv)).map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual(
      [
        ['1', 'Học viên Một', '90,0', '0,0', '27,0'],
        ['2', 'Học viên Hai', '80,0', '0,0', '24,0'],
        ['3', 'Học viên Ba', '70,0', '0,0', '21,0'],
      ],
    );
    await shot(gv, 'TC110', 2);

    // 3. hv1 S09 "Xếp hạng".
    await openS09(hv1, cls);
    await rankingSeg(hv1);
    expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
      ['1', 'Học viên Một', '27,0', 'Vàng'],
      ['2', 'Học viên Hai', '24,0', 'Bạc'],
      ['3', 'Học viên Ba', '21,0', 'Đồng'],
    ]);
    await expect(pin(hv1)).toContainText('Hạng 1/3');
    await shot(hv1, 'TC110', 3);

    // 4. T11 "Khóa tài khoản Học viên Hai".
    await gv.goto(T11);
    await gv.getByLabel('Tìm học viên').fill('hv2@sat.dev');
    await gv.getByRole('button', { name: 'Khóa tài khoản Học viên Hai' }).click();
    await gv.getByRole('alertdialog').getByRole('button', { name: 'Khóa tài khoản' }).click();
    await expect(gv.getByRole('row').filter({ hasText: 'Học viên Hai' })).toContainText('Đã khóa');
    await shot(gv, 'TC110', 4);

    // 5. "Làm mới" on T04 and S09.
    await openRankingTab(gv, cls);
    await refresh(gv);
    const t5 = await tableRows(gv);
    expect([t5[1]!.rank, t5[1]!.name, t5[1]!.score, t5[1]!.locked]).toEqual([
      '2',
      'Học viên Hai',
      '24,0',
      true,
    ]);
    await shot(gv, 'TC110', 5);
    await refresh(hv1);
    const b5 = await boardRows(hv1);
    expect(b5.map((r) => [r.rank, r.name])).toEqual([
      ['1', 'Học viên Một'],
      ['2', 'Học viên Hai'],
      ['3', 'Học viên Ba'],
    ]);
    await expect(hv1.locator('[data-screen="S09"]')).not.toContainText('Đã khóa');
    await expect(pin(hv1)).toContainText('Hạng 1/3');
    await shot(hv1, 'TC110', 6);

    // 6. "Gỡ khỏi lớp: Học viên Ba".
    await gv.goto(T04(cls, 'hoc-vien'));
    await gv.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Ba' }).click();
    await expect(
      gv.getByText(
        'Gỡ Học viên Ba khỏi lớp Lớp HSK1-J15 Sáng? Học viên sẽ không còn thấy lớp này.',
        { exact: true },
      ),
    ).toBeVisible();
    await gv.getByRole('alertdialog').getByRole('button', { name: 'Gỡ khỏi lớp' }).click();
    await expect(gv.getByRole('tabpanel').getByText('Sĩ số 4/100', { exact: true })).toBeVisible();

    // 7. "Làm mới".
    await gv.getByRole('tab', { name: 'Xếp hạng' }).click();
    await expect(gv.locator('[data-screen="T04-xep-hang"]')).toBeVisible();
    await refresh(gv);
    expect((await tableRows(gv)).map((r) => r.name)).toEqual(['Học viên Một', 'Học viên Hai']);
    await shot(gv, 'TC110', 7);
    await refresh(hv1);
    expect((await boardRows(hv1)).map((r) => r.name)).not.toContain('Học viên Ba');
    await expect(pin(hv1)).toContainText('Hạng 1/2');
    await shot(hv1, 'TC110', 8);
  } finally {
    await api(gv, 'POST', `/api/students/${ids.hv2}/unlock`).catch(() => undefined);
    await resetClock(gv);
  }
});
