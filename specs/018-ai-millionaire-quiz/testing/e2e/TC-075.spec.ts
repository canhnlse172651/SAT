import { expect, test } from '@playwright/test';
import { apiAnswer, apiBet, apiNext, closeOpened, key, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-11.8] TC-075 Thao tác đều đặn (mỗi câu một thao tác cách nhau ≥ 3 phút, tổng 75 phút): không thua vì thời gian, thắng ở câu 20', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  const id = r.body.roundId;
  const k = await key(page);
  let last: any = null;
  let total = 0;
  for (let i = 0; i < 20; i++) {
    // every question answered right at once; between questions 3 min 45 s pass before "Câu tiếp" (20 × 3¾ = 75 min)
    last = (await apiAnswer(page, id, i, k.questions[i]!.correct)).body;
    expect(last.status, `câu ${i + 1}`).toBe(i < 19 ? 'active' : 'won');
    if (i < 19) {
      await serverClock(page, 225_000);
      total += 225_000;
      last = (await apiNext(page, id)).body;
      expect(last.status).toBe('active');
    }
  }
  console.log('minutes', total / 60_000);
  expect(last.status).toBe('won');
});
