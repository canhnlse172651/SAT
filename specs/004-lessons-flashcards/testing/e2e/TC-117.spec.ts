import { expect, test } from '@playwright/test';
import {
  T07,
  addStep,
  evidence,
  getLesson,
  gvPage,
  newCurriculum,
  newLesson,
  saveStep,
  taggedPng,
  upload,
} from './helpers';

test('[004:AC-4.6] [004:AC-4.8] TC-117 a deck from the list copies the word pictures; both stay independent', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  const picture = (await upload(page, 'image', 'aiqing.png', taggedPng('aiqing'))).body as { id: string };
  await saveStep(page, les.id, id, 'Từ mới', {
    goal: '',
    blocks: [
      {
        id: 'v',
        type: 'vocab',
        words: [
          { hanzi: '爱情', pinyin: 'àiqíng', pos: 'Danh từ', meaning: 'tình yêu', example: '', image: picture },
          { hanzi: '你好', pinyin: 'nǐ hǎo', pos: 'Cụm từ', meaning: 'xin chào', example: '' },
        ],
      },
    ],
  });
  await page.goto(T07(cur.id, les.id));
  const step = page.getByRole('region', { name: 'Bước học 1' });

  await step.getByRole('button', { name: 'Tạo bộ thẻ từ danh sách này' }).click();
  await expect(step.getByText(/^Khối \d+ · /)).toHaveText(['Khối 1 · Từ vựng', 'Khối 2 · Bộ thẻ từ vựng']);
  await step.getByRole('button', { name: 'Soạn bộ thẻ' }).click();
  const dialog = page.getByRole('dialog', { name: 'Bộ thẻ · Từ mới' });
  const cards = dialog.getByRole('listitem').filter({ hasText: /^Thẻ \d/ });
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0).locator('img')).toHaveAttribute('src', new RegExp(picture.id));
  await expect(cards.nth(1).locator('img')).toHaveCount(0);
  await evidence(page, 'TC-117', 1);

  await cards.nth(0).getByRole('button', { name: 'Gỡ hình ảnh của thẻ' }).click();
  await expect(cards.nth(0).locator('img')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Xong' }).click();
  await step.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(step.getByText('Chưa lưu', { exact: true })).toHaveCount(0);

  const blocks = (await getLesson(page, les.id)).items[0].content.blocks;
  expect(blocks[0].words[0].image?.id).toBe(picture.id); // the word keeps its picture
  expect(blocks[1].cards.map((c: { image: unknown }) => c.image)).toEqual([null, null]);
  await page.reload();
  const again = page.getByRole('region', { name: 'Bước học 1' });
  await again.getByRole('button', { name: 'Chi tiết (1) · từ 1' }).click();
  await expect(again.getByRole('group', { name: 'Chi tiết của từ 1' }).locator('img')).toHaveCount(1);
  await evidence(page, 'TC-117', 2);
});
