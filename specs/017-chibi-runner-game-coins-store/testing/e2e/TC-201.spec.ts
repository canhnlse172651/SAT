import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, presetMissions, rid, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

const runMission = async (page: import('@playwright/test').Page) =>
  ((await api(page, 'GET', '/api/missions/today')).missions as { id: string; progress: number; target: number; state: string }[]).find((m) => m.id === 'run-1')!;

test('[017:AC-22.1] TC-201 lượt 3D 0 câu không tính; lượt cộng 0 xu (giới hạn) vẫn tính; lượt bị từ chối không báo', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  try {
    await wallet(page, { earnedToday: 300 });
    await presetMissions(page, ['topic@nha-hang', 'temple', 'run-1']);
    // 1. lượt 3D, 0 câu
    const r = (await startRun(page, { level: 1 })).body;
    await serverCatchUp(page, 12_000);
    expect((await call(page, 'POST', `/api/game/runs/${r.runId}/result`, { submissionId: rid(), endedAt: new Date(Date.parse(r.startedAt) + 10_000).toISOString(), activeMs: 10_000, coins: 5, distance: 60, endReason: 'ended', answers: [] })).status).toBe(200);
    const m2 = await runMission(page);
    expect([m2.progress, m2.state]).toEqual([0, 'doing']);
    // 3. lượt 3D 1 câu trả lời (activeMs 16000 sau khi dời đồng hồ máy chủ), cộng 0 xu (giới hạn)
    const r3 = (await startRun(page, { level: 1 })).body;
    await serverCatchUp(page, 18_000);
    const s = await call(page, 'POST', `/api/game/runs/${r3.runId}/result`, { submissionId: rid(), endedAt: new Date(Date.parse(r3.startedAt) + 16_000).toISOString(), activeMs: 16_000, coins: 0, distance: 130, endReason: 'ended', answers: [{ i: 0, choice: r3.questions[0].correct }] });
    expect(s.status, JSON.stringify(s.body)).toBe(200);
    expect(s.body.credited).toBe(0);
    const m4 = await runMission(page);
    expect([m4.progress, m4.target, m4.state]).toEqual([1, 1, 'done']);
    // 5a. lượt bị từ chối (tooLong) của chính HV này: tiến độ không đổi
    const r5a = (await startRun(page, { level: 1 })).body;
    const rejA = await call(page, 'POST', `/api/game/runs/${r5a.runId}/result`, { submissionId: rid(), endedAt: new Date().toISOString(), activeMs: 3_600_001, coins: 0, distance: 0, endReason: 'ended', answers: [{ i: 0, choice: 0 }] });
    expect(rejA.status).toBe(422);
    expect(rejA.body.error.details.reason).toBe('tooLong');
    expect(await runMission(page)).toEqual(m4);
    // 5b. lượt bị từ chối (tooLong) — trên một HV khác có run-1 chưa xong, để thấy rõ "không báo"
    const other = await newHv(browser);
    await presetMissions(other.page, ['topic@nha-hang', 'temple', 'run-1']);
    const r5 = (await startRun(other.page, { level: 1 })).body;
    const rej = await call(other.page, 'POST', `/api/game/runs/${r5.runId}/result`, { submissionId: rid(), endedAt: new Date().toISOString(), activeMs: 3_600_001, coins: 0, distance: 0, endReason: 'ended', answers: [{ i: 0, choice: 0 }] });
    expect(rej.status).toBe(422);
    expect(rej.body.error.details.reason).toBe('tooLong');
    const m5 = await runMission(other.page);
    expect([m5.progress, m5.state]).toEqual([0, 'doing']);
    expect(await runMission(page)).toEqual(m4);
  } finally {
    await serverClockReset(page);
  }
});
