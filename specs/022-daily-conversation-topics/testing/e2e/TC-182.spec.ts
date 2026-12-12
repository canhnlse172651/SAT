import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';
import { playAllRecording } from './v58';

test.afterEach(closeOpened);

test('[022:AC-26.3] TC-182 Ga tàu and Sân bay: every turn exactly 1 right option; a wrong one counts a mistake with a hint', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  for (const t of ['ga-tau-san-bay', 'san-bay']) {
    await page.goto(TOPIC(t));
    await waitPhase(page, ['await']);
    const r = await playAllRecording(page, { wrong: true });
    console.log('[TC-182]', t, 'turns', r.turns.length, 'hints', r.hints.length);
    expect(r.turns.length).toBeGreaterThan(5);
    for (const x of r.turns) expect(x.rights, `${t} stage ${x.stage} turn ${x.turn}`).toBe(1);
    expect(r.hints.length).toBe(r.turns.length);
    for (const h of r.hints) expect(h).toMatch(/^Chưa đúng/);
    await evidence(page, 'TC-182', t);
  }
});
