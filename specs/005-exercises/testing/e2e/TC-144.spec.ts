import { expect, test } from '@playwright/test';
import { S05, classWithSets, evidence, gvPage, hvPage, set, translate } from './helpers';

test('[005:AC-25.3] [005:AC-14.3] TC-144 HV answers a "Dịch câu" question (390 px)', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(gv, [
    {
      title: 'Bộ dịch',
      content: set([
        translate('Hai chúng tôi đều thích xem phim truyền hình.', ['我们俩都喜欢看电视剧。'], '俩 = hai'),
        translate('Tôi là người Việt Nam.', ['我是越南人。']),
      ]),
    },
  ]);
  const setId = d.sets[0]!;
  const { page } = await hvPage(browser, d.students[0]!);
  await page.goto(S05(d.cls, setId));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();

  // 1. Question 1: sentence, "Gợi ý" 俩 = hai, one multi-line box (no auto-capitalise, no spell check), the help line.
  const q1 = page.getByRole('region', { name: 'Câu 1', exact: true });
  await expect(q1.getByText('Hai chúng tôi đều thích xem phim truyền hình.')).toBeVisible();
  await expect(q1.getByText('Gợi ý: 俩 = hai')).toBeVisible();
  const box = q1.getByRole('textbox', { name: 'Câu 1 · câu dịch' });
  await expect(box).toHaveCount(1);
  expect(await box.evaluate((el) => el.tagName)).toBe('TEXTAREA');
  await expect(box).toHaveAttribute('autocapitalize', 'off');
  await expect(box).toHaveAttribute('spellcheck', 'false');
  await expect(box).toHaveAttribute('autocorrect', 'off');
  await expect(q1.getByText('Gõ câu tiếng Trung bằng bàn phím tiếng Trung của thiết bị')).toBeVisible();
  await evidence(page, 'TC-144', 1);
  await page.getByRole('button', { name: 'Câu sau' }).click();
  const q2 = page.getByRole('region', { name: 'Câu 2', exact: true });
  await expect(q2.getByText('Tôi là người Việt Nam.')).toBeVisible();
  await expect(q2.getByText(/Gợi ý/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Câu trước' }).click();

  // 2. Three spaces: question 1 still "chưa trả lời" on the board.
  await box.fill('   ');
  await expect(page.getByRole('navigation', { name: 'Bảng câu hỏi' }).getByRole('button', { name: 'Câu 1 · chưa trả lời' })).toBeVisible();
  // 3. 301 characters pasted: 300 kept.
  await box.fill('');
  await box.focus();
  await page.keyboard.insertText('好'.repeat(301));
  expect((await box.inputValue()).length).toBe(300);
  // 4. "我们俩都喜欢看电视剧" over two lines: "đã hoàn thành"; the submit question names question 2.
  await box.fill('我们俩都喜欢\n看电视剧');
  await expect(page.getByRole('navigation', { name: 'Bảng câu hỏi' }).getByRole('button', { name: 'Câu 1 · đã hoàn thành' })).toBeVisible();
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await expect(page.getByRole('alertdialog')).toContainText('1 câu chưa hoàn thành: 2');
  await evidence(page, 'TC-144', 2);
  await page.getByRole('alertdialog').getByRole('button', { name: 'Làm tiếp' }).click();
});
