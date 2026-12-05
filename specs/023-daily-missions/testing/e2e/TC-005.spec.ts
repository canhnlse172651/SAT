import { expect, test } from '@playwright/test';
import { OLD_IDS, TOPIC_STAGES, closeOpened, newHv, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.1] [023:AC-2.3] TC-005 a new HV (150 xu) gets one mission per slot of the V26-89 pool', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, 150, 0);
  const t = await today(page);
  console.log(JSON.stringify(t.missions));
  expect(t.missions).toHaveLength(3);
  const [e, m, h] = t.missions;
  expect(e.slot).toBe('easy');
  expect(e.id).toMatch(/^topic@/);
  const topic = e.id.slice(6);
  expect(Object.keys(TOPIC_STAGES)).toContain(topic);
  expect(e).toMatchObject({ xu: 50, target: TOPIC_STAGES[topic], progress: 0, state: 'doing' });
  expect(m.slot).toBe('medium');
  expect(['temple', 'lucky']).toContain(m.id);
  expect(m).toMatchObject({ xu: 40, target: m.id === 'temple' ? 2 : 1 });
  expect(h.slot).toBe('hard');
  expect(['run-1', 'quiz-1']).toContain(h.id);
  expect(h).toMatchObject({ xu: 30, target: 1 });
  for (const x of t.missions) expect(x.id).not.toMatch(OLD_IDS);
});
