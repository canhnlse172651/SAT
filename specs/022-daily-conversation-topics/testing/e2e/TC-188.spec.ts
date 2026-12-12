import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, newHv, waitPhase } from './helpers';
import { noV58, playAllRecording } from './v58';

test.afterEach(closeOpened);

const RUNS = ['khach-san', 'sieu-thi-cho', 'tra-sua-ca-phe', 'di-lai', 'benh-vien', 'ngan-hang-buu-dien', 'ga-tau-san-bay', 'san-bay', 'sieu-thi-cho', 'di-lai'];
const OLD = ['khach-san/1', 'khach-san/2', 'sieu-thi-cho/3', 'tra-sua-ca-phe/1', 'di-lai/2', 'benh-vien/3', 'ngan-hang-buu-dien/1', 'ngan-hang-buu-dien/3', 'ga-tau-san-bay/2', 'ga-tau-san-bay/3'];

test('[022:NFR-18] TC-188 10 whole stories (topics 2 – 9): 0 choice turns or "anything else?" turns; 10 old S30 links open S31', async ({ browser }) => {
  test.setTimeout(2_400_000);
  const problems: string[] = [];
  let turns = 0;
  for (const [i, t] of RUNS.entries()) {
    const { page, ctx } = await newHv(browser, { viewport: DESKTOP });
    await page.goto(TOPIC(t));
    await waitPhase(page, ['await']);
    const r = await playAllRecording(page);
    turns += r.turns.length;
    for (const x of r.turns) {
      if (x.rights !== 1) problems.push(`${i} ${t} stage ${x.stage} turn ${x.turn}: ${x.rights} right options`);
      if (x.branch) problems.push(`${i} ${t}: a branch option`);
      if (/Chọn việc bạn muốn làm|Làm thêm việc khác/.test(x.prompt)) problems.push(`${i} ${t}: V26-58 prompt ${x.prompt}`);
      if (x.options.some((o) => /Ra về/.test(o))) problems.push(`${i} ${t}: "Ra về" option`);
    }
    await expect(page.getByRole('button', { name: 'Xem tổng kết' })).toBeVisible();
    await noV58(page);
    console.log('[TC-188] run', i + 1, t, 'turns', r.turns.length);
    await ctx.close();
  }
  const { page } = await newHv(browser, { viewport: DESKTOP });
  for (const l of OLD) {
    await page.goto(`/giai-tri/giao-tiep/${l}`);
    await expect(page.locator('[data-screen="S31"]'), l).toBeVisible();
    await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
  }
  console.log('[TC-188] turns', turns, 'problems', JSON.stringify(problems));
  expect(problems).toEqual([]);
});
