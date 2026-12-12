// IT-G helpers: everything of IT-E's helpers plus the exam screens (S07 / S08 / T16) and T11 actions.
import { type Page, expect } from '@playwright/test';
import { S07 } from '../IT-E/helpers';

export * from '../IT-E/helpers';

/** The S07 card of an exam. */
export const examCard = (hv: Page, name: string) =>
  hv.locator('article', { has: hv.getByRole('heading', { name }) });

/** S07 → "Vào thi" → "Bắt đầu làm bài" → S08 with its countdown. */
export async function startExamOnScreen(hv: Page, name: string) {
  await hv.goto(S07);
  await examCard(hv, name).getByRole('button', { name: 'Vào thi' }).click();
  await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(hv.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
}
/** S08: choose an option of the question on screen. */
export async function chooseExam(hv: Page, text: string) {
  await hv
    .getByRole('radio', { name: new RegExp(`${text}$`) })
    .or(hv.getByRole('button', { name: new RegExp(text) }))
    .first()
    .click();
}
/** T16 row of a student (by id). */
export const t16Row = (gv: Page, studentId: string) => gv.locator(`tr[data-sid="${studentId}"]`);

/** T11: "<action> <name>" then the confirmation's button. */
export async function t11Action(
  gv: Page,
  action: 'Xóa' | 'Khóa tài khoản' | 'Đặt lại mật khẩu' | 'Mở khóa',
  name: string,
) {
  await gv.getByRole('button', { name: `${action} ${name}`, exact: true }).click();
}
