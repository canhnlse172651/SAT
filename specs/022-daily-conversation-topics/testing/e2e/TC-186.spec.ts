import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';
import { playAllRecording } from './v58';

test.afterEach(closeOpened);

const FIRST: Record<string, RegExp[]> = {
  'ga-tau-san-bay': [/Nhân viên bán vé/, /Nhân viên ga/, /Nhân viên tàu/],
  'san-bay': [/Nhân viên sân bay/, /Nhân viên đổi tiền/, /Nhân viên bán thẻ SIM/, /Nhân viên xuất cảnh/],
};

test('[022:AC-11.9] TC-186 Ga tàu and Sân bay: the first bubble of every stage is the stage character, never a common "Nhân viên hướng dẫn"', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  for (const [t, roles] of Object.entries(FIRST)) {
    await page.goto(TOPIC(t));
    await waitPhase(page, ['await']);
    const r = await playAllRecording(page);
    console.log('[TC-186]', t, JSON.stringify(r.firstWho));
    expect(r.firstWho).toHaveLength(roles.length);
    roles.forEach((re, i) => expect(r.firstWho[i], `${t} stage ${i + 1}`).toMatch(re));
    for (const w of r.firstWho) expect(w).not.toMatch(/hướng dẫn/);
    await evidence(page, 'TC-186', t);
  }
});
