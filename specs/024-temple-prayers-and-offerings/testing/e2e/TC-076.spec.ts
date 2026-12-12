import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { CUSHIONS, HD, POINTS, api, closeOpened, evidence, gv, inHall, myPrayers, nameLog, newHv, openTemple, pixelDiff, seesName, sitOn, studentAction, tapWorld, toScreen, txs, watchNames } from './helpers';

test.afterEach(closeOpened);

/** Hai's picture of Một: the floating name's transform (place and head height: kneeling / standing / walking). */
const motOnHai = (hai: Page, name: string) =>
  hai.evaluate((n) => [...document.querySelectorAll<HTMLElement>('.temple-name')].find((e) => e.textContent === n)?.style.transform ?? null, name);

// 2026-12-04 (AC-11.7): every first action after the lock is refused — Hai never sees it — and Một goes to A01.
test('[024:AC-11.4] [024:AC-11.7] TC-076 the GV locks Học viên Một: gone from Hai\'s S32 ≤ 10 s; each first action after a lock is refused, unseen by Hai, and Một goes to A01', async ({ browser }) => {
  test.setTimeout(420_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const teacher = await gv(browser);
  await openTemple(hai.page);
  await inHall(hai.page);
  await watchNames(hai.page);
  const prayers0 = (await myPrayers(mot.page)).length;
  const tx0 = (await txs(mot.page)).length;
  // Một đang ngồi (bồ đoàn 6), Hai xem
  await openTemple(mot.page);
  await inHall(mot.page);
  await sitOn(mot.page, 6);
  await expect.poll(() => seesName(hai.page, mot.name)).toBe(true);
  await evidence(hai.page, 'TC-076', 1);
  // 1. GV khóa tài khoản Học viên Một (T04 / danh sách học viên)
  const t0 = Date.now();
  await studentAction(teacher.page, mot.name, 'Khóa tài khoản', 'Khóa tài khoản');
  let gone = Infinity;
  const end = Date.now() + 15_000;
  while (Date.now() < end && gone === Infinity) {
    const e = (await nameLog(hai.page)).find((x) => x.name === mot.name && x.t >= t0 && !x.vis);
    if (e) gone = e.t - t0;
    else await hai.page.waitForTimeout(100);
  }
  await evidence(hai.page, 'TC-076', 2);
  // 2. Một's first action after the lock — 4 tries (each: unlock, open S32 again, sit, lock again)
  const tries: Record<string, { a01: boolean; haiSaw: boolean; haiTransforms: string[] }> = {};
  const actions: [string, () => Promise<void>][] = [
    ['Đứng dậy', () => mot.page.getByRole('button', { name: 'Đứng dậy' }).click()],
    ['chạm một điểm sàn', async () => void (await tapWorld(mot.page, { x: POINTS.hallIn.x - 5, z: 5 }))],
    ['chạm một bồ đoàn trống', async () => void (await tapWorld(mot.page, CUSHIONS[8]!))],
    ['Lạy Phật', () => mot.page.getByRole('button', { name: 'Lạy Phật' }).click()],
  ];
  for (const [i, [label, act]] of actions.entries()) {
    if (i > 0) {
      // mở khóa, vào lại, ngồi, rồi khóa lại (set-up through the GV's API and a fresh sign-in of Một)
      await api(teacher.page, 'POST', `/api/students/${mot.id}/unlock`, undefined, 200);
      await api(mot.page, 'POST', '/api/dev/session', { role: 'HV', userId: mot.id }, 201);
      await openTemple(mot.page);
      await inHall(mot.page);
      await sitOn(mot.page, 6);
      await expect.poll(() => seesName(hai.page, mot.name), { timeout: 10_000 }).toBe(true);
      await hai.page.waitForTimeout(800);
      await api(teacher.page, 'POST', `/api/students/${mot.id}/lock`, undefined, 200);
      await hai.page.waitForTimeout(300);
    }
    // what Hai sees of Một from now on: a stand-up, walk, sit or bow would move / raise the name (or its picture)
    const before = await motOnHai(hai.page, mot.name);
    const q = await toScreen(hai.page, CUSHIONS[6]!, 0.6);
    const r = q.scale * 1.4;
    const clip = { x: q.x - r, y: q.y - r * 1.4, width: r * 2, height: r * 2.2 };
    const shot0 = await hai.page.screenshot({ clip });
    await act().catch(() => undefined);
    const seen: string[] = [];
    let bowSeen = false;
    const t1 = Date.now();
    while (Date.now() - t1 < 4000) {
      const tr = await motOnHai(hai.page, mot.name);
      if (tr && tr !== before && !seen.includes(tr)) seen.push(tr);
      if (label === 'Lạy Phật' && tr) {
        if ((await pixelDiff(hai.page, shot0, await hai.page.screenshot({ clip }))).diff > 400) bowSeen = true;
      }
      await hai.page.waitForTimeout(150);
    }
    await mot.page.waitForURL(/\/dang-nhap/, { timeout: 6000 }).catch(() => undefined);
    tries[label] = { a01: /\/dang-nhap/.test(mot.page.url()), haiSaw: seen.length > 0 || bowSeen, haiTransforms: seen };
    await evidence(mot.page, 'TC-076', `try-${i + 1}`);
  }
  const prayers = (await (async () => {
    await api(teacher.page, 'POST', `/api/students/${mot.id}/unlock`, undefined, 200);
    await api(mot.page, 'POST', '/api/dev/session', { role: 'HV', userId: mot.id }, 201);
    return myPrayers(mot.page);
  })()).length;
  const tx = (await txs(mot.page)).length;
  console.log(JSON.stringify({ gone, tries, newPrayers: prayers - prayers0, newTx: tx - tx0 }));
  await evidence(hai.page, 'TC-076', 3);
  expect.soft(gone, "step 1: gone from Hai's S32 ≤ 10 s").toBeLessThanOrEqual(10_000);
  for (const [label, t] of Object.entries(tries)) {
    expect.soft(t.haiSaw, `step 2 (${label}): Hai does not see the refused action`).toBe(false);
    expect.soft(t.a01, `step 2 (${label}): Một is sent to A01`).toBe(true);
  }
  expect.soft(prayers - prayers0, 'no new prayer').toBe(0);
  expect.soft(tx - tx0, 'no new transaction').toBe(0);
});
