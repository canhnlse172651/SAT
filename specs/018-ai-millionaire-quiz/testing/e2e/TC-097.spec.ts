import { expect, test } from '@playwright/test';
import { api, apiBet, call, closeOpened, key, newHv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

type StudentData = { quizRounds: number; wallets: number; transactions: number };

// Test case sửa 2026-12-08: HV đã xóa không còn phiên nào → GV đọc số bản ghi còn lại bằng GET /api/dev/game/student-data/{id cũ}.
test('[018:AC-15.5] TC-097 GV xóa HV: mọi lượt của HV bị xóa, ví và giao dịch xóa theo 017', async () => {
  const h = await newHv({ balance: 100 });
  const r = await apiBet(h.page, 10);
  expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  expect((await key(h.page)).roundId).toBe(r.body.roundId);
  // ghi id của HV trước khi xóa; tiền điều kiện "HV có lượt và giao dịch"
  const oldId = h.id;
  const before = await api<StudentData>(h.gvPage, 'GET', `/api/dev/game/student-data/${oldId}`);
  console.log('trước khi xóa', JSON.stringify(before));
  expect(before.quizRounds, 'có lượt').toBeGreaterThan(0);
  expect(before.wallets, 'có ví').toBeGreaterThan(0);
  expect(before.transactions, 'có giao dịch').toBeGreaterThan(0);
  // 1. GV xóa HV (001)
  const del = await call(h.gvPage, 'DELETE', `/api/students/${oldId}`);
  expect(del.status, JSON.stringify(del.body)).toBe(204);
  // 2. bằng phiên GV, đọc dữ liệu còn lại của id cũ
  let after: StudentData | null = null;
  await expect
    .poll(
      async () => {
        after = await api<StudentData>(h.gvPage, 'GET', `/api/dev/game/student-data/${oldId}`);
        return after;
      },
      { timeout: 15_000 },
    )
    .toEqual({ quizRounds: 0, wallets: 0, transactions: 0 });
  console.log('sau khi xóa', JSON.stringify(after));
});
