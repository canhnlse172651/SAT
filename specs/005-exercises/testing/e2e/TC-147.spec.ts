/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { api, evidence, gvPage, match, mcq, newClass, newCurriculum, studentIds, uid, write } from './helpers';

const T22 = (id: string) => `/gv/bai-thi/${id}`;
/** dd/MM/yyyy HH:mm in Vietnam time (what T22 takes). */
const vnInput = (d: Date) => {
  const v = new Date(d.getTime() + 7 * 3600e3).toISOString();
  return `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)} ${v.slice(11, 16)}`;
};

test('[005:AC-2.1] [005:AC-24.1] TC-147 exams (006, T22): no "Dịch câu", no "Xáo thứ tự phương án"; old exams work as before', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const cls = await newClass(page, cur.id, await studentIds(page));
  // An exam draft saved the way exams were saved before 2026-10-30 (no shuffle flag in its content).
  const name = `Bài thi cũ ${uid()}`;
  const content = {
    instructions: '',
    stepId: null,
    questions: [
      mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]),
      match('Nối từ với nghĩa', [['你好', 'xin chào'], ['谢谢', 'cảm ơn']]),
      write('Viết chữ Hán', 'nǐ hǎo', ['你好'], 'xin chào'),
    ],
  };
  const ex = await api<any>(page, 'POST', '/api/exams', { name, content, classIds: [cls.id], opensAt: null, durationMin: null, closesAt: null });

  // 1. T22, "Thêm câu hỏi": the nine kinds of 006 AC-2.4, no "Dịch câu".
  await page.goto(T22(ex.id));
  await expect(page.getByLabel('Tên bài thi')).toHaveValue(name);
  await page.getByRole('button', { name: 'Thêm câu hỏi' }).click();
  await expect(page.getByRole('menu', { name: 'Dạng câu hỏi' }).getByRole('menuitem')).toHaveText([
    'Trắc nghiệm',
    'Trắc nghiệm từ vựng – Chọn nghĩa',
    'Trắc nghiệm từ vựng – Chọn chữ Hán',
    'Trắc nghiệm từ vựng – Chọn pinyin',
    'Điền chỗ trống',
    'Nối cặp',
    'Sắp xếp từ thành câu',
    'Viết chữ Hán theo pinyin',
    'Đọc hiểu',
  ]);
  await expect(page.getByRole('menuitem', { name: 'Dịch câu' })).toHaveCount(0);
  await evidence(page, 'TC-147', 1);
  await page.keyboard.press('Escape');
  // 2. The question part: no "Xáo thứ tự phương án".
  await expect(page.getByRole('region', { name: 'Câu 3', exact: true })).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Xáo thứ tự phương án' })).toHaveCount(0);
  await expect(page.getByText('Xáo thứ tự phương án')).toHaveCount(0);
  await expect(page.getByText('Mỗi học viên thấy phương án trắc nghiệm theo thứ tự riêng')).toHaveCount(0);
  // The old exam still saves and schedules as before.
  await page.getByLabel('Hướng dẫn (tùy chọn)').fill('Không dùng từ điển');
  await page.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(page.getByText(/^Đã lưu lúc \d\d:\d\d$/)).toBeVisible();
  const now = new Date((await api<any>(page, 'GET', '/api/exams')).serverNow);
  const open = new Date(Math.floor(now.getTime() / 60_000) * 60_000 + 24 * 3600e3);
  await page.getByLabel('Giờ mở').fill(vnInput(open));
  await page.getByLabel('Thời lượng (phút)').fill('45');
  await page.getByLabel('Giờ đóng').fill(vnInput(new Date(open.getTime() + 120 * 60_000)));
  await page.getByRole('button', { name: 'Lên lịch' }).click();
  const v = new Date(open.getTime() + 7 * 3600e3).toISOString();
  await expect(page.getByText(`Đã lên lịch · mở lúc ${v.slice(11, 16)} ${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)}`)).toBeVisible();
  await evidence(page, 'TC-147', 2);
  const saved = await api<any>(page, 'GET', `/api/exams/${ex.id}`);
  expect(saved.state).toBe('scheduled');
  expect(saved.content.questions).toHaveLength(3);
});
