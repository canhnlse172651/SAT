import { expect, test } from '@playwright/test';
import { api, apiBet, apiQuit, apiSeq, closeOpened, evidence, gv, newPage, setWallet, voc30 } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });

const QUIZ = /AI là triệu phú|cược|Cược|Thắng AI|lượt chơi/;

test('[018:AC-15.2] TC-094 GV (T01, T04, T11, T15, T23 – T28) và HV khác (S09, S12) không thấy lượt / cược / kết quả; điểm xếp hạng không đổi', async () => {
  const g = await gv();
  await voc30(g.page);
  const hv1 = await newPage();
  const me = await api(hv1.page, 'POST', '/api/dev/session', { role: 'HV' }, 201);
  const hv1Id: string = me.user.id;
  const students = await api(g.page, 'GET', '/api/students?limit=100');
  const list: any[] = students.items ?? students;
  const other = list.find((s) => s.id !== hv1Id && /hv2@sat\.dev/.test(s.email ?? ''))!;
  expect(other, 'hv2').toBeTruthy();
  const hv2 = await newPage();
  await api(hv2.page, 'POST', '/api/dev/session', { role: 'HV', userId: other.id }, 201);
  const readS09 = async () => {
    await hv2.page.goto('/hv/xep-hang');
    await hv2.page.waitForLoadState('networkidle').catch(() => undefined);
    await hv2.page.waitForTimeout(1200);
    return hv2.page.locator('main').innerText();
  };
  const s09Before = await readS09();
  // hv1: a won and a lost round
  await setWallet(hv1.page, 500);
  const lobby = await api(hv1.page, 'GET', '/api/game/quiz');
  if (lobby.round?.status === 'active') await apiQuit(hv1.page, lobby.round.roundId);
  const r1 = await apiBet(hv1.page, 100);
  expect((await apiSeq(hv1.page, r1.body.roundId, 0, 'r'.repeat(20))).status).toBe('won');
  const r2 = await apiBet(hv1.page, 50);
  await apiQuit(hv1.page, r2.body.roundId);
  // GV screens
  const classes = await api(g.page, 'GET', '/api/classes');
  const classId = (classes.items ?? classes)[0]?.id;
  const paths = ['/gv', `/gv/lop-hoc/${classId}`, '/gv/hoc-vien', `/gv/hoc-vien/${hv1Id}`, '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang'];
  for (const p of paths) {
    await g.page.goto(p);
    await g.page.waitForLoadState('networkidle').catch(() => undefined);
    await g.page.waitForTimeout(800);
    expect(await g.page.locator('body').innerText(), p).not.toMatch(QUIZ);
  }
  await evidence(g.page, 'TC-094', 'T15');
  // the other HV: S09, S12 of hv1
  const s09After = await readS09();
  expect(s09After).not.toMatch(QUIZ);
  expect(s09After).toBe(s09Before);
  await hv2.page.goto(`/hv/hoc-vien/${hv1Id}`);
  await hv2.page.waitForLoadState('networkidle').catch(() => undefined);
  await hv2.page.waitForTimeout(1200);
  expect(await hv2.page.locator('body').innerText()).not.toMatch(QUIZ);
  await evidence(hv2.page, 'TC-094', 'S12');
});
