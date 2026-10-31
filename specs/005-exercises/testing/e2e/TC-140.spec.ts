/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import { T14, T21, classWithSets, doSet, evidence, gvPage, hvPage, loaded, pictureMatchSet, setContent } from './helpers';

test('[005:AC-8.9] TC-140 GV: Cột B images on T14 and T21 with "Phóng to"', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const d = await classWithSets(gv, [{ title: 'Bộ nối hình', content: await pictureMatchSet(gv) }]);
  const setId = d.sets[0]!;
  const hv1 = d.students[0]!;
  // HV1 submitted (every pair linked correctly).
  const q = (await setContent(gv, d.les, setId)).questions[0];
  const { page: hv } = await hvPage(browser, hv1);
  await doSet(hv, d.cls, setId, { [q.id]: { pairs: Object.fromEntries(q.pairs.map((p: any) => [p.id, p.bId])) } });

  // 1. T14 of HV1's submission: images inside the Cột B items, text under the image, "Phóng to" opens it.
  await gv.goto(T14(d.cls, hv1, setId));
  const answer = gv.getByRole('list', { name: 'Câu trả lời câu 1' });
  const key = gv.getByRole('list', { name: 'Đáp án đúng câu 1' });
  await expect(answer.locator('img')).toHaveCount(4);
  await expect(key.locator('img')).toHaveCount(4);
  expect(await loaded(answer.locator('img')), 'T14 images load').toEqual([300, 300, 300, 300]);
  for (const h of await answer.locator('img').evaluateAll((xs) => xs.map((x) => x.getBoundingClientRect().height))) {
    expect(h).toBeGreaterThan(0);
    expect(h).toBeLessThanOrEqual(96);
  }
  const item = answer.locator('li', { hasText: '电视剧' });
  const [ib, tb] = await Promise.all([item.locator('img').boundingBox(), item.getByText('电视剧').boundingBox()]);
  expect(tb!.y).toBeGreaterThanOrEqual(ib!.y + ib!.height - 1);
  await answer.getByRole('button', { name: /^Phóng to / }).first().click();
  await expect(gv.getByRole('dialog').getByRole('img')).toBeVisible();
  await evidence(gv, 'TC-140', 1);
  await gv.getByRole('dialog').getByRole('button', { name: 'Đóng' }).click();
  await expect(gv.getByRole('dialog')).toHaveCount(0);

  // 2. T21, tab "Bài tập": the Cột B items show their images; "Phóng to" opens one and links nothing.
  await gv.goto(T21(d.cur, d.les));
  await gv.getByRole('tab', { name: /^Bài tập/ }).click();
  // V23: T21 lists the sets as on S11; the set opens like S05.
  await gv.getByRole('tabpanel').getByRole('button', { name: /Bộ nối hình/ }).click();
  const colB = gv.getByRole('tabpanel').getByRole('group', { name: 'Cột B' });
  await expect(colB.locator('button.qv-item img')).toHaveCount(5);
  expect(await loaded(colB.locator('button.qv-item img')), 'T21 images load').toEqual([300, 300, 300, 300, 300]);
  for (const h of await colB.locator('button.qv-item img').evaluateAll((xs) => xs.map((x) => x.getBoundingClientRect().height)))
    expect(h).toBeLessThanOrEqual(96);
  const withText = colB.locator('button.qv-item', { hasText: '电视剧' });
  const [ib2, tb2] = await Promise.all([withText.locator('img').boundingBox(), withText.getByText('电视剧').boundingBox()]);
  expect(tb2!.y).toBeGreaterThanOrEqual(ib2!.y + ib2!.height - 1);
  await colB.getByRole('button', { name: /^Phóng to / }).first().click();
  await expect(gv.getByRole('dialog').getByRole('img')).toBeVisible();
  await evidence(gv, 'TC-140', 2);
  await gv.getByRole('dialog').getByRole('button', { name: 'Đóng' }).click();
  await expect(colB.locator('.qv-item__no')).toHaveCount(0);
});
