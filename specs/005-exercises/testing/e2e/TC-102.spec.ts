/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { api, evidence, gvPage, hvPage, match, mcq, newClass, newCurriculum, otherGvPage, studentIds, uid, write } from './helpers';

const T16 = (id: string, cls: string) => `/gv/bai-thi/${id}/ket-qua?lop=${cls}`;
const T14x = (id: string, cls: string, hv: string) => `/gv/bai-nop?thi=${id}&lop=${cls}&hv=${hv}`;
/** dd/MM/yyyy HH:mm in Vietnam time. */
const vn = (iso: string) => {
  const v = new Date(new Date(iso).getTime() + 7 * 3600e3).toISOString();
  return `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)} ${v.slice(11, 16)}`;
};

test('[005:AC-20.7] TC-102 T14 of a closed exam submission opened from T16 (006)', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page: gv } = await gvPage(browser);
  const students = await api<any>(gv, 'GET', '/api/students');
  const hv1 = students.items[0];
  const cur = await newCurriculum(gv);
  const cls = await newClass(gv, cur.id, await studentIds(gv));
  // A real 006 exam of 3 questions (4 points), assigned to the class: opens now (whole minute), 1 minute long, closes 2 minutes
  // after opening; HV1 takes it and submits (3 / 4); then the exam closes (real time, no clock move).
  const name = `Bài thi T14 ${uid()}`;
  const content = {
    instructions: '',
    stepId: null,
    questions: [
      mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]),
      match('Nối từ với nghĩa', [['你好', 'xin chào'], ['谢谢', 'cảm ơn']]),
      write('Viết chữ Hán', 'nǐ hǎo', ['你好'], 'xin chào'),
    ],
  };
  const draft = await api<any>(gv, 'POST', '/api/exams', { name, content, classIds: [cls.id], opensAt: null, durationMin: null, closesAt: null });
  const now = new Date((await api<any>(gv, 'GET', '/api/exams')).serverNow);
  const opensAt = new Date(Math.floor(now.getTime() / 60_000) * 60_000);
  await api(gv, 'POST', `/api/exams/${draft.id}/schedule`, {
    expectedVersion: draft.version,
    name,
    content,
    classIds: [cls.id],
    opensAt: opensAt.toISOString(),
    durationMin: 1,
    closesAt: new Date(opensAt.getTime() + 2 * 60_000).toISOString(),
  });
  const c = (await api<any>(gv, 'GET', `/api/exams/${draft.id}`)).content;
  const { page: hv } = await hvPage(browser, hv1.id);
  const holder = `h${uid()}xxxxxxxx`.slice(0, 40);
  await api(hv, 'POST', `/api/learn/exams/${draft.id}/start`, { holder });
  const [q1, q2, q3] = c.questions;
  await api(hv, 'POST', `/api/learn/exams/${draft.id}/submit`, {
    holder,
    submitKey: `k${uid()}xxxxxxxx`,
    answers: {
      [q1.id]: { optionIds: [q1.options[0].id] },
      [q2.id]: { pairs: { [q2.pairs[0].id]: q2.pairs[0].bId } },
      [q3.id]: { text: '你好' },
    },
  });
  // Precondition "Bài thi 006 đã đóng": wait until the server time is past the close time.
  const closesAt = new Date(opensAt.getTime() + 2 * 60_000).getTime();
  await expect
    .poll(async () => new Date((await api<any>(gv, 'GET', '/api/exams')).serverNow).getTime() > closesAt, { timeout: 200_000, intervals: [5_000] })
    .toBe(true);
  const sub = await api<any>(gv, 'GET', `/api/exams/${draft.id}/submissions/${hv1.id}?classId=${cls.id}`);

  // 1. T16 of the class → "Xem bài nộp" of HV1 → T14, read-only, with the exam header.
  await gv.goto(T16(draft.id, cls.id));
  await gv.getByRole('row', { name: new RegExp(hv1.displayName) }).getByRole('link', { name: 'Xem bài nộp' }).click();
  await expect(gv).toHaveURL(new RegExp(`/gv/bai-nop\\?thi=${draft.id}`));
  await expect(gv.getByRole('heading', { name: 'Xem bài nộp' })).toBeVisible();
  const facts = gv.locator('dl');
  await expect.soft(facts).toContainText(`Học viên${hv1.displayName}`);
  await expect.soft(facts).toContainText(`Lớp${cls.name}`);
  await expect.soft(facts).toContainText(`Bài thi${name}`);
  await expect.soft(facts).toContainText(`Bắt đầu${vn(sub.startedAt)}`);
  await expect.soft(facts).toContainText(`Nộp lúc${vn(sub.submittedAt)}`);
  await expect.soft(facts).toContainText(/Thời gian làm bài\d+ (giây|phút)/);
  await expect.soft(gv.getByText('Nộp tự động')).toHaveCount(0); // submitted by the HV, not automatically
  // Each question as AC-20.2 / AC-20.3: prompt, result, points, answer, key.
  await expect.soft(gv.getByText('Câu 1 · Trắc nghiệm')).toBeVisible();
  await expect.soft(gv.getByText('Câu 2 · Nối cặp')).toBeVisible();
  await expect.soft(gv.getByText('Câu 3 · Viết chữ Hán')).toBeVisible();
  await expect.soft(gv.getByText('Đúng một phần')).toBeVisible();
  await expect.soft(gv.getByText('Câu trả lời: A. Xin chào')).toBeVisible();
  await expect.soft(gv.getByText(/^Đáp án đúng:/)).toHaveCount(3);
  // Nothing of exercise sets: no Bài, set, Hạn nộp, "Nộp muộn"; nothing can be changed.
  for (const t of [/^Bài$/, /Bộ bài tập/, /Hạn nộp/, /Nộp muộn/]) await expect.soft(gv.getByRole('main').getByText(t)).toHaveCount(0);
  await expect.soft(gv.getByRole('main').getByRole('textbox')).toHaveCount(0);
  await expect.soft(gv.getByRole('main').getByRole('button', { name: /Lưu|Chấm|Sửa/ })).toHaveCount(0);
  await evidence(gv, 'TC-102', 1);
  // The score as AC-20.7 words it: "<điểm>/100" (e.g. "75/100", like 006 AC-15.5).
  await expect.soft(facts, 'AC-20.7 score "<điểm>/100"').toContainText(`${sub.percent}/100`);

  // Not the owner GV: A05; an HV: S01 "Lớp của tôi" (AC-20.5).
  const other = await otherGvPage(browser);
  await other.page.goto(T14x(draft.id, cls.id, hv1.id));
  await expect.soft(other.page.getByText('Không tìm thấy nội dung')).toBeVisible();
  await expect.soft(other.page.getByText(name)).toHaveCount(0);
  await evidence(other.page, 'TC-102', 2);
  await hv.goto(T14x(draft.id, cls.id, hv1.id));
  await expect.soft(hv).toHaveTitle(/Lớp của tôi/);
  await expect.soft(hv.getByText('Câu trả lời: A. Xin chào')).toHaveCount(0);
});
