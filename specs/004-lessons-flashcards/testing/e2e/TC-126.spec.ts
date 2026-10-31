import { expect, test } from '@playwright/test';
import {
  S03,
  addSet,
  deck,
  evidence,
  expectAtTop,
  gvPage,
  hvPage,
  linkPractice,
  longText,
  lpProbe,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishSet,
  publishedStep,
  scrollSettled,
  setDeadline,
  studentIds,
  tocCurrent,
  vnToday,
} from './helpers';

test('[004:AC-14.14] [004:AC-17.4] TC-126 back from S04 / S05 reopens the lesson page at the same step', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  const cur = await newCurriculum(gv);
  const les = await newLesson(gv, cur.id, 'Bài quay lại');
  const steps: string[] = [];
  for (let k = 1; k <= 8; k++) {
    const blocks =
      k === 5
        ? [longText(k, 6), deck([{ id: 'c1', front: '你', meaning: 'bạn' }, { id: 'c2', front: '好', meaning: 'tốt' }], 'Thẻ bước 5')]
        : [longText(k)];
    steps.push(await publishedStep(gv, les.id, `Chủ đề ${k}`, blocks));
  }
  const set = await addSet(gv, les.id);
  await publishSet(gv, les.id, set, 'Ôn bước 6');
  await linkPractice(gv, set, steps[5]!);
  await publishLesson(gv, les.id);
  const cls = await newClass(gv, cur.id, [hv1!]);
  await setDeadline(gv, cls.id, set, vnToday(7));
  const hv = await hvPage(browser, hv1);
  const p = hv.page;
  await lpProbe(p);
  const tocButton = p.getByRole('button', { name: 'Mục lục' });
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });
  const reopenedAt = async (k: number) => {
    await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/buoc/${steps[k - 1]}$`));
    await expect(p.getByRole('heading', { level: 2, name: `Chủ đề ${k}`, exact: true })).toBeVisible();
    await scrollSettled(p);
    await expectAtTop(p, `Chủ đề ${k}`);
    await tocButton.click();
    await expect(tocCurrent(sheet)).toHaveText(`${k}. Chủ đề ${k}`);
    await sheet.getByRole('button', { name: 'Đóng' }).click();
    await expect(sheet).toHaveCount(0);
  };

  // 1. S03 at step 1 → "5. …" → "Học flashcard", mark every card, "Quay lại bước học".
  await p.goto(S03(cls.id, steps[0]!));
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 1', exact: true })).toBeVisible();
  await tocButton.click();
  await sheet.getByRole('button', { name: '5. Chủ đề 5' }).click();
  await scrollSettled(p);
  const step5 = p.getByRole('region', { name: 'Chủ đề 5', exact: true });
  await step5.getByRole('button', { name: 'Học flashcard' }).click();
  await expect(p.getByText('Thẻ 1/2')).toBeVisible();
  await p.getByRole('button', { name: 'Đã thuộc', exact: true }).click();
  await expect(p.getByText('Thẻ 2/2')).toBeVisible();
  await p.getByRole('button', { name: 'Đã thuộc', exact: true }).click();
  const summary = p.getByRole('status').filter({ hasText: 'Tổng kết bộ thẻ' });
  await summary.getByRole('button', { name: 'Quay lại bước học' }).click();
  await reopenedAt(5);
  await evidence(p, 'TC-126', 1);

  // 2. "Học flashcard" again, then the browser back button.
  await step5.getByRole('button', { name: 'Học flashcard' }).click();
  await expect(p.getByText(/Thẻ 1\/2/)).toBeVisible();
  await p.goBack();
  await reopenedAt(5);

  // 3. Scroll to the end of step 6, "Luyện tập: …" (S05), then back.
  const practice = p.getByRole('link', { name: 'Luyện tập: Ôn bước 6' });
  await p.mouse.move(195, 400);
  for (let i = 0; i < 200 && !(await practice.isVisible() && (await practice.boundingBox())!.y < 700); i++) {
    await p.mouse.wheel(0, 150);
    await p.waitForTimeout(30);
  }
  await practice.click();
  await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/bai-tap/${set}$`));
  await p.goBack();
  await reopenedAt(6);
  await evidence(p, 'TC-126', 2);
});
