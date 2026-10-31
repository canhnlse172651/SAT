import { expect, test } from '@playwright/test';
import {
  addStep,
  archiveStep,
  fileBlock,
  gvPage,
  hideSection,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  png,
  publishLesson,
  publishedStep,
  saveStep,
  studentIds,
  text,
  upload,
} from './helpers';

const NOT_FOUND = 'Không tìm thấy nội dung bạn yêu cầu.';
const NOT_MEMBER = 'Bạn không thuộc lớp này hoặc lớp không còn tồn tại';

test('[004:AC-13.2] [004:AC-14.1] [004:AC-14.16] TC-121 lesson page API: visible steps in order, refused like the step', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1, hv2] = await studentIds(gv);
  const cur = await newCurriculum(gv);
  const les = await newLesson(gv, cur.id, 'Bài API trang');
  const img = (await upload(gv, 'image', 'anh.png', png())).body;
  const s1 = await publishedStep(gv, les.id, 'Bước một', [text('<p>一</p>'), fileBlock('image', img, 'Ảnh', 'im')], 'Mục tiêu một');
  const s2 = await addStep(gv, les.id);
  await saveStep(gv, les.id, s2, 'Bước nháp', { goal: '', blocks: [text('<p>草</p>')] });
  const s3 = await publishedStep(gv, les.id, 'Bước ba', [text('<p>三</p>')]);
  const s4 = await publishedStep(gv, les.id, 'Bước lưu trữ', [text('<p>四</p>')]);
  await archiveStep(gv, les.id, s4);
  await publishLesson(gv, les.id);
  const cls = await newClass(gv, cur.id, [hv1!]);
  const member = await hvPage(browser, hv1);
  const pagePath = (step: string) => `/api/learn/classes/${cls.id}/steps/${step}/page`;

  // 1. Every step the HV may open, in section order, with name, goal, blocks (signed links of their own step), practice.
  const res = await member.page.request.get(pagePath(s3));
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.lesson.name).toBe('Bài API trang');
  expect(body.steps.map((s: { id: string }) => s.id)).toEqual([s1, s3]);
  expect(body.steps.map((s: { title: string }) => s.title)).toEqual(['Bước một', 'Bước ba']);
  expect(body.steps[0].goal).toBe('Mục tiêu một');
  expect(body.steps[0].blocks.map((b: { type: string }) => b.type)).toEqual(['text', 'image']);
  const url: string = body.steps[0].blocks[1].file.url;
  expect(url).toContain(`/api/learn/classes/${cls.id}/steps/${s1}/files/`);
  expect(url).toMatch(/[?&]exp=\d+&sig=[\w-]+/);
  expect((await member.page.request.get(url)).status()).toBe(200);
  for (const s of body.steps) expect(Array.isArray(s.practice)).toBe(true);
  expect(JSON.stringify(body)).not.toContain('草');
  expect(JSON.stringify(body)).not.toContain('四');

  const refused = async (p: typeof gv, path: string, status: number, message: string) => {
    const r = await p.request.get(path);
    expect(r.status(), path).toBe(status);
    const text = await r.text();
    expect(JSON.parse(text).error.message, path).toBe(message);
    expect(text).not.toContain('三');
  };
  // 2. Draft and archived steps.
  await refused(member.page, pagePath(s2), 404, NOT_FOUND);
  await refused(member.page, pagePath(s4), 404, NOT_FOUND);
  // 3. Bài học section hidden for the class.
  await hideSection(gv, cls.id, les.id, 'lesson');
  await refused(member.page, pagePath(s3), 404, NOT_FOUND);
  await hideSection(gv, cls.id, les.id, 'lesson', false);
  expect((await member.page.request.get(pagePath(s3))).status()).toBe(200);
  // 4. An HV who is not a member of the class (003 AC-14.5).
  const outsider = await hvPage(browser, hv2);
  const out = await outsider.page.request.get(pagePath(s3));
  expect(out.status()).toBeGreaterThanOrEqual(400);
  const outText = await out.text();
  expect(JSON.parse(outText).error.message).toBe(NOT_MEMBER);
  expect(outText).not.toContain('三');
  // 5. The GV (wrong role): the uniform 404.
  const asGv = await gv.request.get(pagePath(s3));
  expect(asGv.status()).toBe(404);
});
