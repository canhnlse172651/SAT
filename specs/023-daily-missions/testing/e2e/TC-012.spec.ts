import { expect, test } from '@playwright/test';
import { closeOpened, newHv, preset, resetClock, run3d, today } from './helpers';

test.afterEach(closeOpened);

// V26-96: every run is 3D — the result of a 3D run (4 answered gates, 3 right) is sent through the API.
test('[023:AC-3.1] TC-012 a 3D run with 4 answers sends its result → "run-1" 1/1 done, others unchanged', async ({ browser }) => {
  const { page } = await newHv(browser);
  try {
    await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
    const { result } = await run3d(page, 4, { right: 3 });
    expect(result.status, JSON.stringify(result.body)).toBe(200);
    const t = await today(page);
    expect(t.missions[2]).toMatchObject({ id: 'run-1', progress: 1, target: 1, state: 'done' });
    expect(t.missions[0]).toMatchObject({ id: 'topic@nha-hang', progress: 0 });
    expect(t.missions[1]).toMatchObject({ id: 'temple', progress: 0 });
  } finally {
    await resetClock(page);
  }
});
