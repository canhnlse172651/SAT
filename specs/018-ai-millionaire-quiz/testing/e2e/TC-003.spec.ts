import { expect, test } from '@playwright/test';
import { answerUi, api, closeOpened, evidence, gv, newPage, setWallet, startRound, voc30 } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.3] TC-003 HV chưa thuộc lớp và HV có lớp chơi như nhau, không màn hình nào đòi lớp', async () => {
  // HV mới chưa thuộc lớp nào trong workspace seed; hv1 (seed, có lớp)
  const g = await gv();
  await voc30(g.page);
  const s = await api<{ id: string }>(g.page, 'POST', '/api/students', { displayName: 'HV QA không lớp', email: `hv+${Date.now()}@sat.dev` });
  await api(g.page, 'POST', `/api/students/${s.id}/activate`);
  const a = await newPage();
  await api(a.page, 'POST', '/api/dev/session', { role: 'HV', userId: s.id }, 201);
  const b = await newPage();
  const hv1 = await api(b.page, 'POST', '/api/dev/session', { role: 'HV' }, 201);
  expect(hv1.user.displayName).toBeTruthy();
  for (const [n, p] of [['moi', a.page], ['hv1', b.page]] as const) {
    await setWallet(p, 100);
    // close any round hv1 may have from the seed
    const lobby = await api(p, 'GET', '/api/game/quiz');
    if (lobby.round?.status === 'active') await api(p, 'POST', `/api/game/quiz/rounds/${lobby.round.roundId}/quit`, {});
    await setWallet(p, 100);
    await startRound(p, 10);
    await answerUi(p, true);
    await expect(p.getByText('Chính xác!')).toBeVisible();
    const text = await p.locator('body').innerText();
    expect(text).not.toMatch(/lớp học|Lớp |giáo trình|Giáo trình/);
    await evidence(p, 'TC-003', n);
  }
});
