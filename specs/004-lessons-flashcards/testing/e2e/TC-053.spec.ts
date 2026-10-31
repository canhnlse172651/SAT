import { expect, test } from '@playwright/test';
import {
  S04,
  SMOOTH,
  addSet,
  addStep,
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
  saveStep,
  scrollSettled,
  startRecording,
  stopRecording,
  tocCurrent,
} from './helpers';

test.use(SMOOTH);

test('[004:AC-7.6] [004:AC-14.10] [004:AC-14.12] TC-053 T21 "Bài học" is the S03 lesson page with its TOC, nothing recorded', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id, 'Bài xem như HV');
  const first = await publishedStep(
    page,
    les.id,
    'Hội thoại',
    [
      { id: 'd', type: 'dialogue', kind: 'dialogue', title: '', lines: [{ speaker: 'A', hanzi: '你好', pinyin: 'nǐ hǎo', translation: 'Xin chào' }] },
      deck([{ id: 'c1', front: '你', pinyin: 'nǐ', meaning: 'bạn' }]),
      longText(1),
    ],
    'Chào hỏi',
  );
  const draft = await addStep(page, les.id);
  await saveStep(page, les.id, draft, 'Bản nháp', { goal: '', blocks: [longText(2)] });
  const third = await publishedStep(page, les.id, 'Luyện tập cuối', [longText(3, 30)]);
  const set = await addSet(page, les.id);
  await publishSet(page, les.id, set, 'Luyện từ mới');
  await linkPractice(page, set, third);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  await lpProbe(page);

  // 1. T06 → "Xem như học viên" (T21), tab "Bài học" ("Web").
  await page.goto(`/gv/giao-trinh/${cur.id}`);
  await page.getByRole('listitem', { name: 'Bài xem như HV', exact: true }).getByRole('button', { name: 'Xem như học viên: Bài xem như HV' }).click();
  await expect(page).toHaveURL(/\/xem-truoc$/);
  await expect(page.getByRole('tab', { name: /Bài học/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('radio', { name: 'Web' })).toBeChecked();

  // 2. One lesson page: name of the Bài, "Mục lục" sidebar on the left, steps one after another.
  const lp = page.locator('article.lp');
  await expect(lp.getByText('Bài xem như HV', { exact: true })).toBeVisible();
  const side = lp.getByRole('complementary');
  const toc = side.getByRole('navigation', { name: 'Mục lục' });
  await expect(toc.getByRole('button')).toHaveText(['1. Hội thoại', '2. Luyện tập cuối']);
  const sb = (await side.boundingBox())!;
  const cb = (await lp.locator('.lp__content').boundingBox())!;
  expect(sb.x + sb.width).toBeLessThanOrEqual(cb.x);
  await expect(lp.locator('h2')).toHaveText(['Hội thoại', 'Luyện tập cuối']);
  const s1 = page.getByRole('region', { name: 'Hội thoại', exact: true });
  const s3 = page.getByRole('region', { name: 'Luyện tập cuối', exact: true });
  await expect(s1.getByText('Bước 1/2', { exact: true })).toBeVisible();
  await expect(s1.getByText('Mục tiêu: Chào hỏi')).toBeVisible();
  await expect(s1.getByText('你好').first()).toBeVisible();
  await expect(s1.getByRole('button', { name: 'Học flashcard' })).toBeVisible();
  await expect(s3.getByText('Bước 2/2', { exact: true })).toBeVisible();
  await evidence(page, 'TC-053', 1);

  // 3. "Gồm cả mục Nháp": the draft at position 2, banded, tagged "Nháp" in the TOC, "Bước x/3".
  await page.getByRole('switch', { name: 'Gồm cả mục Nháp' }).click();
  await expect(lp.locator('h2')).toHaveText(['Hội thoại', 'Bản nháp', 'Luyện tập cuối']);
  const s2 = page.getByRole('region', { name: 'Bản nháp', exact: true });
  await expect(s2.getByText('Nháp — học viên chưa thấy')).toBeVisible();
  const band = (await s2.getByText('Nháp — học viên chưa thấy').boundingBox())!;
  expect(band.y).toBeLessThan((await s2.getByRole('heading', { name: 'Bản nháp' }).boundingBox())!.y);
  await expect(s1.getByText('Nháp — học viên chưa thấy')).toHaveCount(0);
  const items = toc.getByRole('button');
  await expect(items).toHaveCount(3);
  await expect(items.nth(1)).toContainText('2. Bản nháp');
  await expect(items.nth(1).getByText('Nháp', { exact: true })).toBeVisible();
  await expect(items.nth(0).getByText('Nháp', { exact: true })).toHaveCount(0);
  await expect(items.nth(2).getByText('Nháp', { exact: true })).toHaveCount(0);
  for (const [i, s] of [s1, s2, s3].entries()) await expect(s.getByText(`Bước ${i + 1}/3`, { exact: true })).toBeVisible();

  // 4. Item 3 of the TOC: smooth scroll until the name of step 3 is at the top; item 3 highlighted.
  await startRecording(page);
  await items.nth(2).click();
  await scrollSettled(page);
  const path = await stopRecording(page);
  expect(path.length, `scroll positions: ${path.join(', ')}`).toBeGreaterThan(4);
  await expectAtTop(page, 'Luyện tập cuối');
  await expect(tocCurrent(side)).toHaveCount(1);
  await expect(tocCurrent(side)).toContainText('3. Luyện tập cuối');
  await evidence(page, 'TC-053', 2);

  // No edit button / "AI tạo"; "Luyện tập: …" and "Về trang bài" disabled; no "Trước" / "Tiếp".
  await expect(page.getByText('AI tạo')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^(Sửa|Lưu nháp|Lưu thay đổi|Xuất bản)$/ })).toHaveCount(0);
  await expect(s3.getByRole('button', { name: 'Luyện tập: Luyện từ mới' })).toBeDisabled();
  await expect(lp.getByRole('button', { name: 'Về trang bài' })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Trước|Tiếp/ })).toHaveCount(0);

  // 5. "Pinyin" off; "Học flashcard" in step 1, "Đã thuộc", close.
  await expect(s1.getByText('nǐ hǎo', { exact: true })).toBeVisible();
  await s1.getByRole('switch', { name: 'Pinyin' }).click();
  await expect(s1.getByText('nǐ hǎo', { exact: true })).toHaveCount(0);
  await s1.getByRole('button', { name: 'Học flashcard' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Thẻ 1/1')).toBeVisible();
  await dialog.getByRole('button', { name: 'Đã thuộc' }).click();
  await expect(dialog.getByText('Tổng kết bộ thẻ')).toBeVisible();
  await evidence(page, 'TC-053', 3);
  await dialog.getByRole('button', { name: 'Đóng' }).first().click();
  await expect(dialog).toHaveCount(0);

  // 6. Nothing recorded: on S04 the HV's card is still "Chưa đánh dấu".
  await hv.page.goto(S04(cls.id, first, 'k'));
  await expect(hv.page.getByText('Thẻ 1/1')).toBeVisible();
  await expect(hv.page.getByText('Chưa đánh dấu', { exact: true }).first()).toBeVisible();
  await expect(hv.page.getByText('Đã thuộc', { exact: true }).and(hv.page.locator('.chip'))).toHaveCount(0);
  await evidence(hv.page, 'TC-053', 4);
});
