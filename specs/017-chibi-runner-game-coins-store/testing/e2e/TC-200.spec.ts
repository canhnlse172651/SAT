import { expect, test } from '@playwright/test';
import { api, apiSimpleRun, call, closeOpened, newHv, presetMissions } from './helpers';

test.afterAll(closeOpened);

const runMission = async (page: import('@playwright/test').Page) =>
  ((await api(page, 'GET', '/api/missions/today')).missions as { id: string; progress: number; target: number; state: string }[]).find((m) => m.id === 'run-1')!;

test('[017:AC-22.1] TC-200 lượt đơn giản 2 câu báo "Chơi 1 lượt Chạy cùng chibi" đúng một lần', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await presetMissions(page, ['topic@nha-hang', 'temple', 'run-1']);
  const r = await apiSimpleRun(page, 2);
  expect(r.result.status).toBe(200);
  const m1 = await runMission(page);
  console.log(JSON.stringify(m1));
  expect([m1.progress, m1.target, m1.state]).toEqual([1, 1, 'done']);
  const again = await call(page, 'POST', `/api/game/runs/${r.run.runId}/result`, r.body);
  expect(again.status).toBe(200);
  expect(await runMission(page)).toEqual(m1);
});
