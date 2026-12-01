import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, closeOpened, enterHall, evidence, gv, nameLog, newHv, openTemple, seesName, sitOn, studentAction, tapWorld, waitYou, watchNames } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-11.4] TC-076 the GV locks Học viên Một: gone from Hai\'s S32 ≤ 10 s, Một sent to A01 at the next action', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  const teacher = await gv(browser);
  await openTemple(hai.page);
  await enterHall(hai.page);
  await watchNames(hai.page);
  // Một đang ngồi (bồ đoàn 6), Hai xem
  await openTemple(mot.page);
  await enterHall(mot.page);
  await sitOn(mot.page, 6);
  await expect.poll(() => seesName(hai.page, mot.name)).toBe(true);
  await evidence(hai.page, 'TC-076', 1);
  // 1. GV khóa tài khoản Học viên Một (danh sách học viên T11)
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
  const urlAfterLock = mot.page.url();
  console.log('gone after ms', gone, '| Một url when gone', urlAfterLock);
  // the cushion is free for Hai
  await sitOn(hai.page, 6);
  await hai.page.getByRole('button', { name: 'Đứng dậy' }).click();
  await waitYou(hai.page, (s) => s.you?.pose === 'stand');
  // Một's next actions on S32 → A01 is expected at the first of them
  const atA01 = async () => {
    await mot.page.waitForURL(/\/dang-nhap/, { timeout: 4000 }).catch(() => undefined);
    return /\/dang-nhap/.test(mot.page.url());
  };
  const after: Record<string, boolean> = {};
  await mot.page.getByRole('button', { name: 'Đứng dậy' }).click();
  after['Đứng dậy'] = await atA01();
  if (!after['Đứng dậy']) {
    await evidence(mot.page, 'TC-076', 'mot-after-stand');
    await tapWorld(mot.page, CUSHIONS[7]!);
    await mot.page.waitForTimeout(3000);
    after['chạm bồ đoàn 7'] = await atA01();
    if (!after['chạm bồ đoàn 7'] && (await mot.page.getByRole('button', { name: 'Lạy Phật' }).count())) {
      await mot.page.getByRole('button', { name: 'Lạy Phật' }).click();
      after['Lạy Phật'] = await atA01();
    }
    await evidence(mot.page, 'TC-076', 'mot-still-in-S32');
    // an action that calls the server
    if (!(await atA01())) {
      await mot.page.getByRole('button', { name: 'Lời cầu nguyện của tôi' }).click();
      after['Lời cầu nguyện của tôi'] = await atA01();
    }
  }
  console.log('Một at A01 after', JSON.stringify(after));
  await evidence(mot.page, 'TC-076', 3);
  expect(gone, "gone from Hai's S32 ≤ 10 s").toBeLessThanOrEqual(10_000);
  expect(after['Đứng dậy'], 'Một bị đưa về A01 ở thao tác kế tiếp (Đứng dậy)').toBe(true);
});
