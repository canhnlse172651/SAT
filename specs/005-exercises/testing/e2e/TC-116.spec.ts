/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { type Page, expect, test } from '@playwright/test';
import {
  S05, S06, T14, T21, boardNo, classWithSets, doSet, evidence, gvPage, hvPage, mcq, p95, pagerOf, set, setContent,
} from './helpers';

/** 10 Mbps both ways, 100 ms latency (Chromium network emulation). */
async function slow(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 100,
    downloadThroughput: (10 * 1024 * 1024) / 8,
    uploadThroughput: (10 * 1024 * 1024) / 8,
  });
}

/**
 * Page moves on a 100-question set (V23): "Trang sau", "Trang 20", question 87 on the board (when there is one), "Trang 1";
 * 3 rounds; time from the click until the first question of the new page is shown (`shown(n)`).
 */
async function moves(scope: Page, shown: (n: number) => ReturnType<Page['getByText']>, board: boolean) {
  const times: number[] = [];
  const pager = pagerOf(scope);
  for (let round = 0; round < 3; round++) {
    const steps: [() => Promise<void>, number][] = [
      [() => pager.getByRole('button', { name: 'Trang sau' }).click(), 6],
      [() => pager.getByRole('button', { name: 'Trang 20', exact: true }).click(), 96],
      ...(board ? ([[() => boardNo(scope, 87).click(), 86]] as [() => Promise<void>, number][]) : []),
      [() => pager.getByRole('button', { name: 'Trang 1', exact: true }).click(), 1],
    ];
    for (const [act, first] of steps) {
      const t0 = Date.now();
      await act();
      await expect(shown(first)).toBeVisible({ timeout: 5_000 });
      times.push(Date.now() - t0);
    }
  }
  return times;
}

test('[005:NFR-2] TC-116 S05, page moves on S05 / S06 / T21 and T14 of a 100-question set on a 10 Mbps / 100 ms network', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page: gv } = await gvPage(browser);
  const qs = Array.from({ length: 100 }, (_, k) => mcq(`Câu ${k + 1}: 你好 nǐ hǎo?`, [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }]));
  const d = await classWithSets(gv, [{ title: 'Bộ 100 câu', content: set(qs) }, { title: 'Bộ 100 câu (2)', content: set(qs.map((q) => ({ ...q, id: `${q.id}b`, options: q.options.map((o: any) => ({ ...o, id: `${o.id}b` })) }))) }]);
  const [setA, setB] = d.sets as [string, string];
  // A submission of 100 questions for T14.
  const saved = (await setContent(gv, d.les, setB)).questions;
  const { page: done } = await hvPage(browser, d.students[1]!);
  await doSet(done, d.cls, setB, Object.fromEntries(saved.map((q: any) => [q.id, { optionIds: [q.options[0].id] }])));

  // 1. HV: open S05, "Bắt đầu làm" until the first question (5 runs, fresh page each).
  const hvTimes: number[] = [];
  for (let k = 0; k < 5; k++) {
    const { page, ctx } = await hvPage(browser, d.students[0]!);
    await slow(page);
    const t0 = Date.now();
    await page.goto(S05(d.cls, setA));
    await page.getByRole('button', { name: /^(Bắt đầu làm|Tiếp tục làm)$/ }).click();
    await expect(page.getByText('Câu 1/100')).toBeVisible({ timeout: 15_000 });
    hvTimes.push(Date.now() - t0);
    if (k === 4) await evidence(page, 'TC-116', 1);
    await ctx.close();
  }
  // 2. HV: page moves on S05 (doing set A).
  const s05 = await hvPage(browser, d.students[0]!);
  await slow(s05.page);
  await s05.page.goto(S05(d.cls, setA));
  await s05.page.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await expect(s05.page.getByText(/^Câu \d+\/100$/).first()).toBeVisible({ timeout: 15_000 });
  if (!(await s05.page.getByText('Câu 1/100', { exact: true }).isVisible()))
    await pagerOf(s05.page).getByRole('button', { name: 'Trang 1', exact: true }).click();
  const s05Moves = await moves(s05.page, (n) => s05.page.getByText(`Câu ${n}/100`, { exact: true }), true);
  await evidence(s05.page, 'TC-116', 3);
  await s05.ctx.close();
  // 3. The same on S06 (set B, submitted; no board on S06) and on T21 (GV, set A).
  const s06 = await hvPage(browser, d.students[1]!);
  await slow(s06.page);
  await s06.page.goto(S06(d.cls, setB));
  await expect(s06.page.getByText(/^Câu 1 · /).first()).toBeVisible({ timeout: 15_000 });
  const s06Moves = await moves(s06.page, (n) => s06.page.getByText(new RegExp(`^Câu ${n} · `)).first(), false);
  await s06.ctx.close();
  const t21 = await gv.context().newPage();
  await slow(t21);
  await t21.goto(T21(d.cur, d.les));
  await t21.getByRole('tab', { name: /^Bài tập/ }).click();
  await t21.getByRole('tabpanel').getByRole('button', { name: /Bộ 100 câu$|Bộ 100 câu\s*100 câu/ }).first().click();
  await expect(t21.getByText('Câu 1/100', { exact: true })).toBeVisible({ timeout: 15_000 });
  const t21Moves = await moves(t21, (n) => t21.getByText(`Câu ${n}/100`, { exact: true }), true);
  await evidence(t21, 'TC-116', 4);
  await t21.close();

  // 4. GV: T14 of the 100-question submission.
  const gvTimes: number[] = [];
  for (let k = 0; k < 5; k++) {
    const ctx = gv.context();
    const page = await ctx.newPage();
    await slow(page);
    const t0 = Date.now();
    await page.goto(T14(d.cls, d.students[1]!, setB));
    await expect(page.getByText('Câu 100 · Trắc nghiệm')).toBeVisible({ timeout: 15_000 });
    gvTimes.push(Date.now() - t0);
    if (k === 4) await evidence(page, 'TC-116', 2);
    await page.close();
  }
  console.log(`TC-116: S05 ${hvTimes.join(', ')} ms (p95 ${p95(hvTimes)}); T14 ${gvTimes.join(', ')} ms (p95 ${p95(gvTimes)})`);
  console.log(`TC-116: page moves p95 — S05 ${p95(s05Moves)} ms [${s05Moves.join(', ')}]; S06 ${p95(s06Moves)} ms [${s06Moves.join(', ')}]; T21 ${p95(t21Moves)} ms [${t21Moves.join(', ')}]`);
  expect(p95(hvTimes)).toBeLessThanOrEqual(3000);
  expect(p95(s05Moves)).toBeLessThanOrEqual(500);
  expect(p95(s06Moves)).toBeLessThanOrEqual(500);
  expect(p95(t21Moves)).toBeLessThanOrEqual(500);
  expect(p95(gvTimes)).toBeLessThanOrEqual(2000);
});
