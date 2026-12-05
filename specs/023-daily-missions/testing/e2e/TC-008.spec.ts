import { expect, test } from '@playwright/test';
import { closeOpened, hvOf, newWorkspace, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.3] TC-008 workspace without vocabulary: 20 new HVs (150 xu) all get "run-1", never "quiz-1"', async ({ browser }) => {
  test.setTimeout(300_000);
  const gv = await newWorkspace(browser);
  const hard: string[] = [];
  for (let i = 0; i < 20; i++) {
    const hv = await hvOf(browser, gv.page);
    await wallet(hv.page, 150, 0);
    const t = await today(hv.page);
    hard.push(t.missions[2].id);
    await hv.ctx.close();
  }
  console.log(hard.join(','));
  expect(hard.every((h) => h === 'run-1'), hard.join(',')).toBe(true);
});
