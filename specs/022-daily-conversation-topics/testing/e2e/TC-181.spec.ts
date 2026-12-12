import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';
import { noV58, playAllRecording } from './v58';

test.afterEach(closeOpened);

test('[022:AC-26.2] TC-181 Trà sữa & cà phê whole story: no "Làm thêm việc khác hoặc chào ra về." and no "Ra về"', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('tra-sua-ca-phe'));
  await waitPhase(page, ['await']);
  const r = await playAllRecording(page);
  for (const t of r.turns) {
    expect(t.prompt).not.toMatch(/Làm thêm việc khác hoặc chào ra về/);
    for (const o of t.options) expect(o).not.toMatch(/Ra về/);
  }
  expect(r.turns.length).toBeGreaterThan(5);
  await noV58(page);
  await evidence(page, 'TC-181', 1);
});
