import { expect, test } from '@playwright/test';
import {
  S03,
  T21,
  evidence,
  gvPage,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  taggedPng,
  upload,
} from './helpers';

test('[004:AC-15.1] [004:AC-15.5] [004:AC-14.4] TC-119 the HV sees the "Chi tiết" of a word on S03 (and T21)', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const picture = (await upload(page, 'image', 'aiqing.png', taggedPng('aiqing'))).body;
  const words = [
    {
      hanzi: '爱情',
      pinyin: 'àiqíng',
      pos: 'Danh từ',
      meaning: 'tình yêu',
      example: '我们的爱情很简单。',
      radicals: '爫',
      collocations: '简单的爱情\n爱上',
      exampleMeaning: 'Tình yêu của chúng tôi rất giản dị.',
      image: picture,
    },
    { hanzi: '你好', pinyin: 'nǐ hǎo', pos: 'Cụm từ', meaning: 'xin chào', example: '' },
  ];
  const step = await publishedStep(page, les.id, 'Từ mới', [{ id: 'v', type: 'vocab', words }]);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  const p = hv.page;
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto(S03(cls.id, step));

  const expected = [
    '爱情\nàiqíng\nDanh từ\ntình yêu\nBộ thủ: 爫\n我们的爱情很简单。\nTình yêu của chúng tôi rất giản dị.\nCụm từ cố định\n简单的爱情\n爱上',
    '你好\nnǐ hǎo\nCụm từ\nxin chào',
  ];
  const rows = p.locator('.sv-vocab__row');
  await expect(rows).toHaveCount(2);
  expect(await rows.allInnerTexts()).toEqual(expected); // one collocation per line; nothing shown for word 2
  const thumb = p.getByRole('button', { name: 'Xem ảnh của từ 爱情 toàn màn hình' });
  await expect(thumb).toBeVisible();
  await expect(p.getByRole('button', { name: /^Xem ảnh của từ/ })).toHaveCount(1);
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await evidence(p, 'TC-119', 1);

  await thumb.click();
  const box = p.getByRole('dialog');
  await expect(box).toBeVisible();
  const plus = box.getByRole('button', { name: 'Phóng to' });
  for (let i = 0; i < 10 && (await plus.isEnabled()); i++) await plus.click();
  await expect(box.getByText('400%')).toBeVisible();
  await expect(plus).toBeDisabled();
  await box.getByRole('button', { name: 'Đóng' }).click();
  await expect(p.getByRole('dialog')).toHaveCount(0);

  await page.goto(T21(cur.id, les.id));
  await expect(page.getByRole('button', { name: 'Xem ảnh của từ 爱情 toàn màn hình' })).toBeVisible();
  expect(await page.locator('.sv-vocab__row').allInnerTexts()).toEqual(expected);
  await evidence(page, 'TC-119', 2);
});
