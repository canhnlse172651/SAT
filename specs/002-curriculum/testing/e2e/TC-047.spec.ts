import { test, expect } from '@playwright/test';
import { AI_SET, READY_SET, READY_STEP, addItem, addLesson, asGv, call, createCurriculum, getLesson, uid } from './helpers';

test('[002:AC-19.4] TC-047 mục chưa đạt điều kiện xuất bản thì không duyệt', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-047 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  await addItem(page, l.id, 'lesson', { title: 'Cũ', content: READY_STEP });
  await addItem(page, l.id, 'exercise', { title: 'Bộ cũ', content: READY_SET });
  const titles = async () => (await getLesson(page, l.id)).items.map((i: { section: string; title: string }) => `${i.section}:${i.title}`);
  const before = await titles();

  // Bài học: step 2 has an empty Văn bản block — "<tên mục> — <lý do của 004>".
  const steps = [
    { title: 'Bước AI 1', content: READY_STEP },
    { title: 'Bước AI 2', content: { blocks: [{ type: 'text', text: '' }] } },
  ];
  const r = await call(page, 'POST', '/dev/curriculum/ai-approve', { lessonId: l.id, section: 'lesson', items: steps, token: 'x' });
  expect(r.status).toBe(422);
  expect(r.body.error.message).toBe('Không thể duyệt: Bước AI 2 — Khối 1 · Văn bản: chưa có chữ');
  expect(await titles()).toEqual(before);

  // Bài tập: a named set without questions — "<tên bộ> — <lý do của 005>".
  const sets = [
    { title: 'Bộ AI 1', content: AI_SET },
    { title: 'Bộ AI 2', content: { questions: [] } },
  ];
  const r2 = await call(page, 'POST', '/dev/curriculum/ai-approve', { lessonId: l.id, section: 'exercise', items: sets, token: 'x' });
  expect(r2.status).toBe(422);
  expect(r2.body.error.message).toBe('Không thể duyệt: Bộ AI 2 — Bộ bài tập cần ít nhất 1 câu hỏi để xuất bản');
  expect(await titles()).toEqual(before);
});
