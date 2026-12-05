import { expect, test } from '@playwright/test';
import { api, claimMission, closeOpened, evidence, newHv, openLobby, play, presetMissions, quizWin, simplePlay, voc30Words, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.2] TC-196 xu của 018 / 023 không tính vào giới hạn 300 xu; lượt đơn giản vẫn cộng vào "Hôm nay"', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 500, earnedToday: 120 });
  await presetMissions(page, ['topic@nha-hang', 'temple', 'run-1'], [0, 2, 0]); // "Cầu nguyện và cúng dường" đã xong
  // 1. thắng "AI là triệu phú" cược 10
  const q = await quizWin(page, 10);
  console.log('quiz', JSON.stringify(q.last));
  // 2. nhận thưởng nhiệm vụ đã xong
  const c = await claimMission(page, 'medium');
  console.log('claim', c.status, JSON.stringify(c.body));
  expect(c.status).toBeLessThan(300);
  // 3.
  const tx = (await api(page, 'GET', '/api/game/transactions')).items as { kind?: string; amount: number }[];
  const win = tx.filter((t) => t.amount > 0 && t.kind === 'quizWin').reduce((n, t) => n + t.amount, 0);
  const reward = tx.filter((t) => t.kind === 'mission').reduce((n, t) => n + t.amount, 0);
  const w = (await api(page, 'GET', '/api/game')).wallet;
  console.log(JSON.stringify({ tx, w }));
  expect(win).toBe(30);
  expect(reward).toBe(40);
  expect(w.balance).toBe(500 - 10 + win + reward);
  expect(w.earnedToday).toBe(120);
  // 4. lượt đơn giản đúng 2 câu
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simplePlay(page, voc30Words(), 2);
  await expect(page.getByText('Được cộng: 10 xu')).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-196');
  expect((await api(page, 'GET', '/api/game')).wallet.earnedToday).toBe(130);
});
