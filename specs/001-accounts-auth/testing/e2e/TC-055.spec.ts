import { test, expect } from '@playwright/test';
import { classWithSets, doSet, hvPage, mcq, set, setContent } from '../../../005-exercises/testing/e2e/helpers';
import { activeStudent, evidence, newGvPage, row, T11 } from './helpers';

test('[001:AC-13.3] TC-055 Không xóa được HV đã có bài nộp; nút "Khóa tài khoản" mở hộp thoại khóa', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newGvPage(browser, 'Cô Bài Nộp');
  const hv = await activeStudent(page, { name: 'Đã Nộp Bài' });
  // module 005 exists: the HV submits one exercise set
  const d = await classWithSets(page, [{ title: 'Bộ TC055', content: set([mcq('你好 là gì?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }])]) }], {
    students: [hv.id],
  });
  const h = await hvPage(browser, hv.id);
  const q = (await setContent(page, d.les, d.sets[0]!)).questions[0];
  await doSet(h.page, d.cls, d.sets[0]!, { [q.id]: { optionIds: [q.options[0].id] } });
  await h.ctx.close();

  // GV: "Xóa", confirm
  await page.goto(T11);
  await row(page, hv.name).getByRole('button', { name: `Xóa ${hv.name}` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Xóa' }).click();
  const msg = page.getByText('Học viên đã có bài nộp nên không thể xóa để giữ kết quả học tập. Bạn có thể khóa tài khoản thay thế.');
  await expect(msg).toBeVisible();
  await expect(row(page, hv.name)).toHaveCount(1);
  await evidence(page, 'TC-055', 1);
  const lockBtn = page.getByRole('alertdialog').getByRole('button', { name: 'Khóa tài khoản' });
  await lockBtn.click();
  const lockDlg = page.getByRole('alertdialog');
  await expect(lockDlg.getByRole('heading', { name: 'Khóa tài khoản?' })).toBeVisible();
  await expect(lockDlg).toContainText('Học viên sẽ bị đăng xuất khỏi mọi thiết bị.');
  await evidence(page, 'TC-055', 2);
  await ctx.close();
});
