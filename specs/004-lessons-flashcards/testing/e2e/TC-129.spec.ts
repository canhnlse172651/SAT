import { expect, test } from '@playwright/test';
import {
  S03,
  archiveStep,
  evidence,
  gvPage,
  hideSection,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  studentIds,
  text,
} from './helpers';

const NOT_FOUND = 'Không tìm thấy nội dung bạn yêu cầu.';

test('[004:AC-14.16] [004:AC-13.4] TC-129 no step the HV may open: no lesson page, A05', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  const cur = await newCurriculum(gv);
  // Bài A: 2 published steps, later both archived.
  const a = await newLesson(gv, cur.id, 'Bài A');
  const a1 = await publishedStep(gv, a.id, 'A một', [text('<p>甲</p>')]);
  const a2 = await publishedStep(gv, a.id, 'A hai', [text('<p>乙</p>')]);
  await publishLesson(gv, a.id);
  // Bài B: a published step, its Bài học section hidden in the class.
  const b = await newLesson(gv, cur.id, 'Bài B');
  const b1 = await publishedStep(gv, b.id, 'B một', [text('<p>丙</p>')]);
  await publishLesson(gv, b.id);
  const cls = await newClass(gv, cur.id, [hv1!]);
  const hv = await hvPage(browser, hv1);
  const p = hv.page;
  // The HV opened Bài A once and keeps the address.
  const oldLink = S03(cls.id, a1);
  await p.goto(oldLink);
  await expect(p.getByRole('heading', { level: 2, name: 'A một', exact: true })).toBeVisible();
  await archiveStep(gv, a.id, a1);
  await archiveStep(gv, a.id, a2);
  await hideSection(gv, cls.id, b.id, 'lesson');

  const refused = async (path: string, hidden: string[]) => {
    await p.goto(path);
    await expect(p.getByText(NOT_FOUND)).toBeVisible();
    await expect(p.locator('article.lp')).toHaveCount(0);
    await expect(p.getByRole('navigation', { name: 'Mục lục' })).toHaveCount(0);
    await expect(p.getByRole('button', { name: 'Mục lục' })).toHaveCount(0);
    for (const t of hidden) await expect(p.getByText(t)).toHaveCount(0);
  };
  // 1. The old S03 address of Bài A.
  await refused(oldLink, ['A một', 'A hai', '甲']);
  await evidence(p, 'TC-129', 1);
  // 2. The S03 address of a step of Bài B.
  await refused(S03(cls.id, b1), ['B một', '丙']);
  await evidence(p, 'TC-129', 2);
});
