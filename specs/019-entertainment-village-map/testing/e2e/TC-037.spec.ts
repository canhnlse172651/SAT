import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, RUNNER, closeOpened, newHv, setBalance, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-8.6] TC-037 the lobby sound switch: off by default, kept, the same as S25; the runner has its own', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 100);
  await page.goto(QUIZ);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const sound = page.getByRole('switch', { name: 'Âm thanh' });
  await expect(sound).not.toBeChecked();
  await sound.click();
  await expect(sound).toBeChecked();
  // 2. back to the map, the lobby again
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await page.goto(QUIZ);
  await expect(page.getByRole('switch', { name: 'Âm thanh' })).toBeChecked();
  // 3. "Vào chơi" → S25's sound button is on
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page).toHaveURL(/tro-choi\/ai-la-trieu-phu/);
  const s25 = page.getByRole('button', { name: /Âm thanh/ }).or(page.getByRole('switch', { name: /Âm thanh/ })).first();
  await expect(s25).toBeVisible();
  const pressed = (await s25.getAttribute('aria-pressed')) ?? (await s25.getAttribute('aria-checked'));
  console.log('[TC-037] S25 sound control', await s25.evaluate((e) => e.outerHTML.slice(0, 200)));
  expect(pressed, 'S25 sound on').toBe('true');
  // 4. the runner lobby has its own switch
  await page.goto(RUNNER);
  const rs = page.getByRole('switch', { name: 'Âm thanh' });
  await expect(rs).not.toBeChecked();
  await rs.click();
  await expect(rs).toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('sat.game.sound'))).not.toBeNull();
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Âm thanh' })).toBeChecked();
});
