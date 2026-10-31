import { test, expect } from '@playwright/test';
import { AI_SET, READY_SET, READY_STEP, addItem, addLesson, asGv, call, createCurriculum, getLesson, learningData, ok, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

const CHANGED = 'Nội dung của Bài đã thay đổi. Hãy xem lại danh sách trước khi duyệt.';

test('[002:AC-19.5] TC-048 phần đổi sau khi mở hộp duyệt thì không thay thế', async ({ page }) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-048 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  const e1 = await addItem(page, l.id, 'exercise', { title: 'E1', content: READY_SET });
  await addItem(page, l.id, 'exercise', { title: 'E2', content: READY_SET });
  await addItem(page, l.id, 'lesson', { title: 'B1', content: READY_STEP });
  const titlesOf = async (section: string) =>
    (await getLesson(page, l.id)).items
      .filter((i: { section: string }) => i.section === section)
      .map((i: { title: string }) => i.title);
  const items = [{ title: 'AI 1', content: AI_SET }];

  // Bài tập: a set is added at T07 between the preview and the approval.
  const p1 = await ok(page, 'POST', '/dev/curriculum/ai-approve/preview', { lessonId: l.id, section: 'exercise', items });
  await page.goto(`/gv/giao-trinh/${c.id}/bai/${l.id}/thu-cong`);
  await page.getByRole('button', { name: 'Thêm bộ bài tập' }).click();
  await expect(page.getByRole('region', { name: 'Bộ bài tập 3' })).toBeVisible();

  const r1 = await call(page, 'POST', '/dev/curriculum/ai-approve', { lessonId: l.id, section: 'exercise', items, token: p1.token });
  expect(r1.status).toBe(409);
  expect(r1.body.error.code).toBe('SECTION_CHANGED');
  expect(r1.body.error.message).toBe(CHANGED);
  expect(r1.body.error.details.deleted).toEqual(['E1', 'E2', '']);
  expect(await titlesOf('exercise')).toEqual(['E1', 'E2', '']);

  // E1 gets its first learning data between the preview and the approval.
  const p2 = await ok(page, 'POST', '/dev/curriculum/ai-approve/preview', { lessonId: l.id, section: 'exercise', items });
  await learningData(page, e1);
  const r2 = await call(page, 'POST', '/dev/curriculum/ai-approve', { lessonId: l.id, section: 'exercise', items, token: p2.token });
  expect(r2.status).toBe(409);
  expect(r2.body.error.message).toBe(CHANGED);
  expect(r2.body.error.details.archived).toEqual(['E1']);
  expect(await titlesOf('exercise')).toEqual(['E1', 'E2', '']);

  // Bài học: a step is added at T07 between the preview and the approval — same message.
  const steps = [{ title: 'Bước AI 1', content: READY_STEP }];
  const p3 = await ok(page, 'POST', '/dev/curriculum/ai-approve/preview', { lessonId: l.id, section: 'lesson', items: steps });
  await page.getByRole('tab', { name: /Bài học/ }).click();
  await page.getByRole('button', { name: 'Thêm bước học' }).click();
  await expect(page.getByRole('region', { name: 'Bước học 2' })).toBeVisible();
  const r3 = await call(page, 'POST', '/dev/curriculum/ai-approve', { lessonId: l.id, section: 'lesson', items: steps, token: p3.token });
  expect(r3.status).toBe(409);
  expect(r3.body.error.code).toBe('SECTION_CHANGED');
  expect(r3.body.error.message).toBe(CHANGED);
  expect(r3.body.error.details.deleted).toEqual(['B1', '']);
  expect(await titlesOf('lesson')).toEqual(['B1', '']);
});
