import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, RUNNER, closeOpened, evidence, newHv, setBalance } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-8.1] TC-032 S27 is full-window: chibi area + panel with name, description, xu, settings, buttons', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await setBalance(page, 500);
  for (const [path, name, desc] of [
    [QUIZ, 'AI là triệu phú', 'Trả lời 20 câu tiếng Trung, đặt cược xu, thắng gấp 3.'],
    [RUNNER, 'Chạy cùng chibi', 'Chạy cùng nhân vật của bạn, trả lời tiếng Trung, nhận xu.'],
  ]) {
    await page.goto(path!);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page.getByText(desc!, { exact: true })).toBeVisible();
    await expect(page.locator('.lobby__balance')).toHaveText('500 xu');
    await expect(page.getByRole('group', { name: 'Cài đặt' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Quay lại bản đồ' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Nhân vật' })).toBeVisible();
    for (const sel of ['.hv-tabbar', '.hv-brand', '.hv-head', '.hv-head__cart']) await expect(page.locator(sel).first()).toBeHidden();
    await evidence(page, 'TC-032', path!.endsWith('phu') ? 'quiz' : 'runner');
  }
});
