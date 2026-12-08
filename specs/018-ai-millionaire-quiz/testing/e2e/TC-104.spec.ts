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
  // step 2 (server log of a round): needs the hermetic server started with LOG_LEVEL=info (tests/e2e/server.mjs reads it
  // from the environment since fix F4) and its output file in SAT_QA_SERVER_LOG.
  const logFile = process.env['SAT_QA_SERVER_LOG'];
  expect(logFile, 'SAT_QA_SERVER_LOG (server started with LOG_LEVEL=info) — otherwise step 2 is blocked').toBeTruthy();
  // one round of A with a bet, 50:50, graded answers, its end and the win credit
  const rw = await apiBet(A.page, 10);
  const idW: string = rw.body.roundId;
  await apiFifty(A.page, idW, 0);
  const end = await apiSeq(A.page, idW, 0, 'r'.repeat(20));
  expect(end.status).toBe('won');
  await A.page.waitForTimeout(1500);
  const { readFileSync } = await import('node:fs');
  const lines = readFileSync(logFile!, 'utf8')
    .split('\n')
    .filter((l) => l.includes(idW))
    .map((l) => {
      try {
        return JSON.parse(l) as Record<string, unknown>;
      } catch {
        return null;
      }
    })
    .filter((x): x is Record<string, unknown> => !!x);
  const actions = lines.map((l) => String(l['action'] ?? (l['msg'] as Record<string, unknown> | undefined)?.['action'] ?? l['msg']));
  console.log('log actions of the round', JSON.stringify([...new Set(actions)]), 'lines', lines.length);
  console.log('sample', JSON.stringify(lines.slice(0, 2)));
  for (const a of ['wallet.quizBet', 'quiz.round.start', 'quiz.fifty', 'quiz.answer', 'quiz.round.end', 'wallet.quizSettle']) expect(actions, a).toContain(a);
  for (const l of lines) {
    expect(String(l['userId'] ?? ''), 'mã HV').toBe(A.id);
    expect(String(l['workspaceId'] ?? ''), 'workspace').toMatch(/^[0-9a-f]{24}$/);
  }
  const money = lines.filter((l) => ['wallet.quizBet', 'quiz.round.start', 'wallet.quizSettle'].includes(String(l['action'])));
  for (const l of money) expect(typeof l['amount'], `số xu trong ${String(l['action'])}`).toBe('number');
  const txt = JSON.stringify(lines);
  expect(txt).not.toContain(A.name);
  expect(txt).not.toContain(A.email);
  // no answer content: none of the words of the round's questions
  const words = ((await A.page.request.get('/api/dev/game/quiz/current').then((r) => r.json()).catch(() => null))?.questions ?? []) as { hanzi?: string }[];
  for (const w of words) if (w.hanzi) expect(txt).not.toContain(w.hanzi);
  expect(txt).not.toMatch(/[㐀-鿿]/);
});
