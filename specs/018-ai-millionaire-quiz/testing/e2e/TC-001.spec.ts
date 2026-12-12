import { expect, test } from '@playwright/test';
import { LOBBY, closeOpened, evidence, newHv, openMap, openQuizFromList, quizItem } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

const LINE = 'Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3.';

test('[018:AC-1.1] TC-001 Công trình "AI là triệu phú" trên S26 và sảnh chờ S27 có dòng mô tả', async () => {
  const { page } = await newHv({ balance: 1250 });
  await openMap(page);
  // map + keyboard list "Công trình trên bản đồ"
  await expect(page.locator('.village-label[data-item="quiz"]').first()).toContainText('AI là triệu phú');
  const name = (await quizItem(page).getAttribute('aria-label')) ?? (await quizItem(page).innerText());
  expect(name).toContain('AI là triệu phú');
  expect(name).toContain(LINE);
  await evidence(page, 'TC-001', 1);
  await openQuizFromList(page);
  await expect(page).toHaveURL(new RegExp(`${LOBBY}$`), { timeout: 20_000 });
  const panel = page.locator('.lobby__panel');
  await expect(panel.getByRole('heading', { name: 'AI là triệu phú' })).toBeVisible({ timeout: 20_000 });
  await expect(panel.getByText(LINE, { exact: true })).toBeVisible();
  const text = await panel.innerText();
  expect(text).not.toMatch(/thắng \d|Kết quả|Xếp hạng|xếp hạng|Kỷ lục/);
  await evidence(page, 'TC-001', 2);
});
