import { expect, test } from '@playwright/test';
import { closeOpened, newHv, preset, simpleRun, today } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.1] TC-012 a simple run with 4 answers sends its result → "run-1" 1/1 done, others unchanged', async ({ browser }) => {
  const { page } = await newHv(browser);
  await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
  const { result } = await simpleRun(page, 4, { right: 3 });
  expect(result.status, JSON.stringify(result.body)).toBe(200);
  const t = await today(page);
  expect(t.missions[2]).toMatchObject({ id: 'run-1', progress: 1, target: 1, state: 'done' });
  expect(t.missions[0]).toMatchObject({ id: 'topic@nha-hang', progress: 0 });
  expect(t.missions[1]).toMatchObject({ id: 'temple', progress: 0 });
});
