import { expect, test } from '@playwright/test';
import { apiBet, apiQuit, apiSeq, closeOpened, evidence, historyRows, newHv, openMap, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

const vn = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 7 * 3600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
};

test('[018:AC-12.1] TC-076 "Lịch sử xu" trên S26: cược / thắng / cược, mới nhất trước, giờ VN, "Số dư {n} xu" đúng', async () => {
  const { page } = await newHv({ balance: 500 });
  const r1 = await apiBet(page, 100);
  const won = await apiSeq(page, r1.body.roundId, 0, 'r'.repeat(20));
  expect(won.status).toBe('won');
  const r2 = await apiBet(page, 50);
  await apiQuit(page, r2.body.roundId);
  await openMap(page);
  const rows = await historyRows(page);
  const tx = (await transactions(page)).filter((t) => t.kind === 'quizBet' || t.kind === 'quizWin');
  expect(tx).toHaveLength(3);
  expect(rows.slice(0, 3).map((r) => [r.label, r.amount, r.balance])).toEqual([
    ['Cược AI là triệu phú', '−50 xu', 'Số dư 650 xu'],
    ['Thắng AI là triệu phú', '+300 xu', 'Số dư 700 xu'],
    ['Cược AI là triệu phú', '−100 xu', 'Số dư 400 xu'],
  ]);
  expect(rows).toHaveLength(3);
  for (let n = 0; n < 3; n++) {
    expect(rows[n]!.when).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
    expect(rows[n]!.when).toBe(vn(tx[n]!.at));
  }
  await evidence(page, 'TC-076', 1);
});
