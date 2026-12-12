import { expect, test } from '@playwright/test';
import { TEMPLE, call, closeOpened, evidence, newHv, reqId, setBalance } from './helpers';

test.afterEach(closeOpened);

/**
 * The step is a race, so it is played 5 times (a fresh HV each time, balance 500); every round must hold. In the QA run
 * 2026-12-01-0429 4 of 5 single tries broke (one request answered 500 although applied, the HV's wallet reads 500 after).
 */
test('[024:AC-10.5] [024:NFR-5] TC-070 offerings and a lucky-number purchase at once: each applied once or refused, final balance adds up, never below 0', async ({ browser }) => {
  test.setTimeout(150_000);
  const problems: string[] = [];
  let last: import('@playwright/test').Page | null = null;
  for (let round = 1; round <= 5; round++) {
    const { page } = await newHv(browser);
    last = page;
    await setBalance(page, 500);
    const lucky = await call(page, 'GET', '/api/lucky');
    expect(lucky.status).toBe(200);
    // 1. Song song: cúng dường 200, mua số may mắn 3 số (300 xu, 021), cúng dường 100
    const [o200, buy, o100] = await Promise.all([
      call(page, 'POST', '/api/temple/offerings', { requestId: reqId(), amount: 200 }),
      call(page, 'POST', '/api/lucky/tickets', { day: lucky.body.open.day, numbers: [7, 38, 99], requestId: reqId() }),
      call(page, 'POST', '/api/temple/offerings', { requestId: reqId(), amount: 100 }),
    ]);
    const answers = { 'cúng dường 200': o200, 'mua 3 số (300)': buy, 'cúng dường 100': o100 };
    const line = Object.entries(answers)
      .map(([k, r]) => `${k} → ${r.status}${r.body?.error ? ` ${r.body.error.code}` : ''}`)
      .join(' | ');
    // 2. Đọc số dư và "Lịch sử xu"
    const st = await call(page, 'GET', '/api/temple');
    const hist = await call(page, 'GET', '/api/game/transactions');
    const game = await call(page, 'GET', '/api/game');
    console.log(`round ${round}: ${line} || GET /api/temple ${st.status} · transactions ${hist.status} · /api/game ${game.status} balance ${game.body?.wallet?.balance}`);
    for (const [k, r] of Object.entries(answers)) {
      const okRefusal = r.status === 409 && r.body?.error?.code === 'INSUFFICIENT_COINS';
      if (r.status !== 201 && !okRefusal) problems.push(`round ${round}: ${k} answered ${r.status} ${r.body?.error?.code ?? ''}`);
    }
    if (st.status !== 200 || hist.status !== 200) {
      problems.push(`round ${round}: reading the balance / "Lịch sử xu" fails (GET /api/temple ${st.status}, GET /api/game/transactions ${hist.status})`);
      continue;
    }
    const applied = Object.entries({ 200: o200, 300: buy, 100: o100 })
      .filter(([, r]) => r.status === 201)
      .reduce((s, [a]) => s + Number(a), 0);
    const items = hist.body.items as { kind: string; amount: number; balanceAfter: number }[];
    if (st.body.balance !== 500 - applied) problems.push(`round ${round}: balance ${st.body.balance} ≠ 500 − ${applied}`);
    if (st.body.balance < 0 || items.some((x) => x.balanceAfter < 0)) problems.push(`round ${round}: negative balance`);
    if (items.reduce((s, x) => s + x.amount, 0) !== -applied) problems.push(`round ${round}: history sums to ${items.reduce((s, x) => s + x.amount, 0)}, applied −${applied}`);
    if (items.length !== [o200, buy, o100].filter((r) => r.status === 201).length) problems.push(`round ${round}: ${items.length} history rows`);
  }
  // what the last HV sees when it opens S32 afterwards
  await last!.goto(TEMPLE);
  await last!.waitForTimeout(2500);
  await evidence(last!, 'TC-070', 'S32-after');
  console.log('S32 after:', (await last!.locator('[data-screen="S32"]').innerText()).replace(/\s+/g, ' ').slice(0, 200));
  console.log(problems.length ? `problems:\n${problems.join('\n')}` : 'every round held');
  expect(problems).toEqual([]);
});
