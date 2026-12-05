/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, claimMission, closeOpened, evidence, MAP, newHv, presetMissions, quietMap, quizWin, rid, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

const VN = (iso: string) => {
  const d = new Date(Date.parse(iso) + 7 * 3600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
};

test('[017:AC-8.4] TC-198 "Lịch sử xu": nhãn của 017 / 018 / 021 / 023 / 024, ngày giờ, số dư', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  try {
    await wallet(page, { balance: 3000 });
    // lượt chạy
    const r = (await startRun(page, { mode: '3d', level: 1 })).body;
    await serverCatchUp(page, 12_000);
    const run = await api(page, 'POST', `/api/game/runs/${r.runId}/result`, { submissionId: rid(), endedAt: new Date(Date.parse(r.startedAt) + 10_000).toISOString(), activeMs: 10_000, coins: 10, distance: 80, endReason: 'ended', answers: [] });
    // mua Bốt, cược 10 và thắng
    await api(page, 'POST', '/api/store/purchases', { itemId: 'shoes:boots', price: 250, requestId: rid() });
    await quizWin(page, 10);
    // 2 số may mắn, quay số trúng 1 (dev 021)
    const day = (await api(page, 'GET', '/api/lucky')).open.day;
    await api(page, 'POST', '/api/lucky/tickets', { day, numbers: [7, 8], requestId: rid() });
    await api(page, 'POST', '/api/dev/lucky/preset', { numbers: [7, 100, 99, 98, 97, 96, 95, 94, 93, 92] });
    const now = new Date((await api(page, 'POST', '/api/dev/clock', { advanceMs: 0 })).now).getTime();
    const target = Date.parse(`${day}T20:00:05+07:00`);
    if (target > now) await serverCatchUp(page, target - now);
    await api(page, 'POST', '/api/dev/lucky/sweep', {}, 204);
    // 3 nhiệm vụ + thưởng hoàn thành (dev 023), cúng dường 50
    await presetMissions(page, ['topic@nha-hang', 'temple', 'run-1'], [5, 2, 1]);
    for (const s of ['easy', 'medium', 'hard', 'bonus'] as const) {
      const c = await claimMission(page, s);
      expect(c.status, `${s} ${JSON.stringify(c.body)}`).toBeLessThan(300);
    }
    await api(page, 'POST', '/api/temple/offerings', { requestId: rid(), amount: 50 });
    const tx = (await api(page, 'GET', '/api/game/transactions')).items as any[];
    console.log(JSON.stringify(tx.map((t) => [t.kind, t.amount, t.balanceAfter, t.label, t.at])));
    // 1. S26 "Lịch sử xu"
    await quietMap(page);
    await page.goto(MAP);
    await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
    const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
    const rows = sheet.locator('li');
    await expect(rows).toHaveCount(tx.length, { timeout: 15_000 });
    const texts = (await rows.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    console.log(texts.join('\n'));
    const want = [
      /^Cúng dường ở chùa.*−50 xu/, /^Thưởng hoàn thành 3 nhiệm vụ.*\+50 xu/, /^Nhiệm vụ hằng ngày: .+\+\d+ xu/, /^Nhiệm vụ hằng ngày: .+\+\d+ xu/, /^Nhiệm vụ hằng ngày: .+\+\d+ xu/,
      /^Trúng số may mắn \(1 số\).*\+1\.000 xu/, /^Mua số may mắn \(2 số\).*−200 xu/, /^Thắng AI là triệu phú.*\+30 xu/, /^Cược AI là triệu phú.*−10 xu/, /^Mua Bốt.*−250 xu/, new RegExp(`^Lượt chơi.*\\+${run.credited} xu`),
    ];
    expect(texts.length).toBe(want.length);
    for (const [k, re] of want.entries()) {
      expect(texts[k], `dòng ${k + 1}`).toMatch(re);
      expect(texts[k]).toContain(VN(tx[k].at));
      expect(texts[k]).toContain(`Số dư ${tx[k].balanceAfter.toLocaleString('de-DE')} xu`);
    }
    await evidence(page, 'TC-198');
  } finally {
    await serverClockReset(page);
  }
});
