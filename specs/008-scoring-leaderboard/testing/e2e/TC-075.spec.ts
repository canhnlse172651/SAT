import { expect, test } from '@playwright/test';
import { GV_VIEW, HV_VIEW, closeOpened, deadline, evidence, gvPage, hvPage, newClass, openS09, people, submitScore, tc073Data } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-7.10] [008:AC-7.12] TC-075 the first three on the podium, everyone else around it without names or points', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page: gv } = await gvPage(browser);
  // Class A of TC-073 plus Em and Giang (no points, outside the first three rows).
  const d = await tc073Data(browser, gv, { extra: ['Đỗ Thị Em', 'Vũ Văn Giang'] });
  const Em = d.extra[0]!;

  const crowdLabels: string[][] = [];
  for (const [k, vp] of [GV_VIEW, HV_VIEW].entries()) {
    // 1. Em opens S09 of class A (1280 px, then 390 px).
    const { page: em } = await hvPage(browser, Em, vp);
    await openS09(em);
    await expect(em.locator('.rk-stage.is-ready')).toBeVisible({ timeout: 20_000 });
    // Podium: three figures with their labels (name, points, medal) — columns 2nd, 1st, 3rd.
    const pods = em.locator('.rk-pod');
    await expect(pods).toHaveCount(3);
    await expect(em.locator('.rk-pod--1')).toContainText('Nguyễn Văn An');
    await expect(em.locator('.rk-pod--1')).toContainText('Vàng');
    await expect(em.locator('.rk-pod--2')).toContainText('Trần Thị Bình');
    await expect(em.locator('.rk-pod--2')).toContainText('Bạc');
    await expect(em.locator('.rk-pod--3')).toContainText('Phạm Thu Chi');
    await expect(em.locator('.rk-pod--3')).toContainText('Đồng');
    // 6 figures: 3 on the podium, Dũng, Em, Giang around it.
    await expect(em.locator('.rk-scene')).toHaveAttribute('data-figure-count', '6');
    await evidence(em, 'TC-075', k + 1);
    // 2. Tapping the figures around the podium opens nothing.
    const url = em.url();
    const bubbles = em.locator('.rk-bubble');
    for (let i = 0; i < (await bubbles.count()); i++) {
      const b = (await bubbles.nth(i).boundingBox())!;
      await em.mouse.click(b.x + b.width / 2, b.y + b.height + 30);
    }
    await em.waitForTimeout(500);
    expect(em.url()).toBe(url);
    crowdLabels.push(await bubbles.allInnerTexts());
  }

  // A class of only 2 HV (both with points): the 3rd column stays empty.
  const two = await people(gv, ['An', 'Bình']);
  const C2 = await newClass(gv, d.r.cur, [two.An, two.Bình]);
  await deadline(gv, C2.id, d.r.sets.S1a);
  const { page: a2 } = await hvPage(browser, two.An);
  await submitScore(a2, C2.id, d.r.sets.S1a, 9, 10);
  await submitScore((await hvPage(browser, two.Bình)).page, C2.id, d.r.sets.S1a, 8, 10);
  await openS09(a2);
  await expect(a2.locator('.rk-pod')).toHaveCount(2);
  await expect(a2.locator('.rk-pod--3')).toHaveCount(0);
  await expect(a2.locator('.rk-scene')).toHaveAttribute('data-figures', '- -');
  await evidence(a2, 'TC-075', 3);

  // The figures around the podium carry no name, avatar, rank, points or label — except "Bạn" on Em's own figure.
  for (const labels of crowdLabels) {
    for (const text of labels) {
      expect(text, 'label over a figure around the podium').toMatch(/^\s*\(?[Bb]ạn\)?\s*$/);
    }
  }
});
