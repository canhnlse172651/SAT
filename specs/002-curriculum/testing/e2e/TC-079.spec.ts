import { test, expect } from '@playwright/test';
import { addItem, addLesson, asGv, createCurriculum, lessonRow, publishLesson, shot, uid } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

const setOf = (n: number, tag: string) => ({
  questions: Array.from({ length: n }, (_, i) => ({
    type: 'mcq',
    prompt: `${tag} câu ${i + 1}?`,
    options: ['Xin chào', 'Tạm biệt'],
    answer: 0,
  })),
});

test('[002:AC-16.3] TC-079 T21 Bài tập: 10 bộ mỗi trang như S11, bộ 3 câu một trang như S05, quay lại đúng trang', async ({
  page,
}) => {
  await asGv(page);
  const c = await createCurriculum(page, `TC-079 ${uid()}`, 1);
  const l = await addLesson(page, c.id, 'Bài 1');
  const ids: string[] = [];
  for (let i = 1; i <= 12; i++)
    ids.push(await addItem(page, l.id, 'exercise', { title: `Bộ ${i}`, content: setOf(i === 12 ? 3 : 1, `Bộ ${i}`) }));
  await publishLesson(page, l.id, ids);

  await page.goto(`/gv/giao-trinh/${c.id}`);
  await lessonRow(page, 'Bài 1').getByRole('button', { name: 'Xem như học viên: Bài 1' }).click();
  await page.getByRole('tab', { name: /Bài tập/ }).click();
  const panel = page.getByRole('tabpanel');
  const list = panel.getByRole('list').first();
  const pager = panel.getByRole('navigation', { name: 'Phân trang' });

  // (1) sets 1–10 and the pager right below the list, like S11.
  await expect(list.getByRole('button')).toHaveCount(10);
  for (let i = 1; i <= 10; i++) await expect(list.getByRole('button', { name: new RegExp(`^${i} Bộ ${i} `) })).toBeVisible();
  await expect(list.getByRole('button', { name: /Bộ 11/ })).toHaveCount(0);
  await expect(pager.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
  await expect(pager.getByRole('button', { name: 'Trang 1' })).toBeVisible();
  await expect(pager.getByRole('button', { name: 'Trang 2' })).toBeVisible();
  await expect(pager.getByRole('button', { name: 'Trang sau' })).toBeEnabled();
  const lb = (await list.boundingBox())!;
  const pb = (await pager.boundingBox())!;
  expect(pb.y).toBeGreaterThanOrEqual(lb.y + lb.height);
  expect(pb.y - (lb.y + lb.height)).toBeLessThan(40);
  await shot(page, 'TC-079', 1);

  // (2) "Trang sau", open set 12: like S05 — one page, no pager, no "Nộp bài".
  await pager.getByRole('button', { name: 'Trang sau' }).click();
  await expect(list.getByRole('button')).toHaveCount(2);
  await list.getByRole('button', { name: /^12 Bộ 12 / }).click();
  const set = page.getByRole('article', { name: 'Bộ 12' });
  await expect(set.getByRole('navigation', { name: 'Bảng câu hỏi' }).getByRole('button')).toHaveCount(3);
  for (let n = 1; n <= 3; n++) await expect(set.getByText(`Câu ${n}/3`, { exact: true })).toBeVisible();
  await expect(set.getByRole('navigation', { name: 'Phân trang' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Nộp/ })).toHaveCount(0);
  await shot(page, 'TC-079', 2);

  // (3) back to the list on page 2.
  await set.getByRole('button', { name: 'Về danh sách bộ bài tập' }).click();
  await expect(list.getByRole('button')).toHaveCount(2);
  await expect(list.getByRole('button', { name: /^11 Bộ 11 / })).toBeVisible();
  await expect(pager.getByRole('button', { name: 'Trang 2' })).toHaveAttribute('aria-current', 'page');
  await shot(page, 'TC-079', 3);
});
