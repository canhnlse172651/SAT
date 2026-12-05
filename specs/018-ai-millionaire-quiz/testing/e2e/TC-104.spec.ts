import { expect, test } from '@playwright/test';
import { type Page } from '@playwright/test';
import { LOBBY, MAP, S25, apiBet, apiFifty, apiQuit, apiSeq, closeOpened, newHv, quietMap } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });

/** Opens `paths` and returns every /api JSON body the pages received. */
async function bodies(page: Page, paths: string[]) {
  const out: string[] = [];
  const on = async (r: import('@playwright/test').Response) => {
    if (!r.url().includes('/api/')) return;
    out.push(`${r.url()} ${await r.text().catch(() => '')}`);
  };
  page.on('response', on);
  for (const p of paths) {
    await page.goto(p);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(1000);
  }
  page.off('response', on);
  return out;
}

test('[018:NFR-9] [018:NFR-10] TC-104 Phản hồi API của các màn hình không lộ lượt / cược / kết quả của HV khác; log có sự kiện, không PII', async () => {
  const A = await newHv({ balance: 500 });
  const B = await newHv({ balance: 500 });
  const ra = await apiBet(A.page, 70);
  await apiFifty(A.page, ra.body.roundId, 0);
  await apiSeq(A.page, ra.body.roundId, 0, 'rr');
  const rb = await apiBet(B.page, 90);
  await apiSeq(B.page, rb.body.roundId, 0, 'r');
  const idA: string = ra.body.roundId;
  const idB: string = rb.body.roundId;
  await quietMap(A.page);
  await quietMap(B.page);
  // HV screens of A (S09, S10, S12 of B, S26, S27, S25) must not carry B's round, and vice versa
  const hvPaths = (other: string) => ['/hv/xep-hang', '/hv/ho-so', `/hv/hoc-vien/${other}`, MAP, LOBBY, S25];
  const seenA = await bodies(A.page, hvPaths(B.id));
  const seenB = await bodies(B.page, hvPaths(A.id));
  for (const line of seenA) expect(line, line.slice(0, 120)).not.toContain(idB);
  for (const line of seenB) expect(line, line.slice(0, 120)).not.toContain(idA);
  // GV screens of A's workspace: no round, bet or result of any HV
  const gvPaths = ['/gv', '/gv/hoc-vien', `/gv/hoc-vien/${A.id}`, '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang'];
  const seenGv = await bodies(A.gvPage, gvPaths);
  for (const line of seenGv) {
    expect(line, line.slice(0, 120)).not.toContain(idA);
    expect(line, line.slice(0, 120)).not.toMatch(/quizBet|quizWin|"bet":|roundId/);
  }
  console.log('responses', seenA.length, seenB.length, seenGv.length);
  await apiQuit(A.page, idA);
  await apiQuit(B.page, idB);
  // step 2 (server log of a round): the hermetic server (tests/e2e/server.mjs) runs with LOG_LEVEL=warn — no info events
  // to read; this part is recorded as blocked in the report.
});
