import { expect, test } from '@playwright/test';
import {
  MB,
  T07,
  addStep,
  bigPng,
  chooseFile,
  evidence,
  freshGvPage,
  newCurriculum,
  newLesson,
  saveStep,
  storageBytes,
  taggedPng,
  vocab,
} from './helpers';

test('[004:AC-4.8] TC-116 the collapsible "Chi tiết" of a word', async ({ browser }) => {
  const { page } = await freshGvPage(browser); // own workspace: the storage figure is exact
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  await saveStep(page, les.id, id, 'Từ mới', {
    goal: '',
    blocks: [
      vocab([
        { hanzi: '爱情', pinyin: 'àiqíng', pos: 'Danh từ', meaning: 'tình yêu', example: '我们的爱情' },
        { hanzi: '你好', pinyin: 'nǐ hǎo', pos: 'Cụm từ', meaning: 'xin chào', example: '' },
      ]),
    ],
  });
  const before = await storageBytes(page);
  await page.goto(T07(cur.id, les.id));
  const step = page.getByRole('region', { name: 'Bước học 1' });

  // 1. Collapsed by default, buttons "Chi tiết".
  await expect(step.getByRole('group', { name: /^Chi tiết của từ/ })).toHaveCount(0);
  const word1 = step.getByRole('button', { name: 'Chi tiết · từ 1' });
  await expect(word1).toHaveText('Chi tiết');
  await expect(word1).toHaveAttribute('aria-expanded', 'false');
  await expect(step.getByRole('button', { name: 'Chi tiết · từ 2' })).toHaveText('Chi tiết');

  // 2. The fields of word 1 with their limits; "Bộ thủ" is one line, the others several.
  await word1.click();
  const d1 = step.getByRole('group', { name: 'Chi tiết của từ 1' });
  const radicals = d1.getByLabel('Bộ thủ');
  const collocations = d1.getByLabel('Cụm từ cố định');
  const exampleMeaning = d1.getByLabel('Nghĩa ví dụ');
  expect(await radicals.evaluate((e) => e.tagName)).toBe('INPUT');
  expect(await collocations.evaluate((e) => e.tagName)).toBe('TEXTAREA');
  expect(await exampleMeaning.evaluate((e) => e.tagName)).toBe('TEXTAREA');
  for (const [field, max] of [
    [radicals, 100],
    [collocations, 500],
    [exampleMeaning, 300],
  ] as const) {
    await field.click();
    await page.keyboard.insertText('x'.repeat(max + 1));
    await expect(field).toHaveValue('x'.repeat(max));
  }
  await radicals.fill('爫');
  await collocations.fill('简单的爱情\n爱上');
  await exampleMeaning.fill('Tình yêu của chúng ta');
  const picture = taggedPng('aiqing');
  await chooseFile(page, d1.getByRole('button', { name: 'Chọn ảnh' }), { name: 'aiqing.png', mimeType: 'image/png', buffer: picture });
  await expect(d1.getByRole('button', { name: 'Thay ảnh' })).toBeVisible();
  await expect(d1.getByRole('button', { name: 'Gỡ hình minh họa của từ 1' })).toBeVisible();

  // 3. An 11 MB picture for word 2 is refused like the image block.
  await step.getByRole('button', { name: 'Chi tiết · từ 2' }).click();
  const d2 = step.getByRole('group', { name: 'Chi tiết của từ 2' });
  await chooseFile(page, d2.getByRole('button', { name: 'Chọn ảnh' }), {
    name: 'anh11.png',
    mimeType: 'image/png',
    buffer: bigPng(11 * MB),
  });
  await expect(d2.getByText('Tệp anh11.png (11 MB) vượt quá giới hạn 10 MB của khối Hình ảnh.')).toBeVisible();

  // 4. Collapse, save, reload: "Chi tiết (4)" and every field kept; the picture counts in the storage.
  await step.getByRole('button', { name: /· từ 1$/ }).click();
  await step.getByRole('button', { name: /· từ 2$/ }).click();
  await expect(step.getByRole('group', { name: /^Chi tiết của từ/ })).toHaveCount(0);
  await step.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(step.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  await page.reload();
  const again = page.getByRole('region', { name: 'Bước học 1' });
  await expect(again.getByRole('button', { name: 'Chi tiết (4) · từ 1' })).toHaveText('Chi tiết (4)');
  await expect(again.getByRole('button', { name: 'Chi tiết · từ 2' })).toHaveText('Chi tiết');
  await again.getByRole('button', { name: 'Chi tiết (4) · từ 1' }).click();
  const g = again.getByRole('group', { name: 'Chi tiết của từ 1' });
  await expect(g.getByLabel('Bộ thủ')).toHaveValue('爫');
  await expect(g.getByLabel('Cụm từ cố định')).toHaveValue('简单的爱情\n爱上');
  await expect(g.getByLabel('Nghĩa ví dụ')).toHaveValue('Tình yêu của chúng ta');
  await expect(g.locator('img')).toHaveCount(1);
  expect(await storageBytes(page)).toBe(before + picture.length);
  await evidence(page, 'TC-116');
});
