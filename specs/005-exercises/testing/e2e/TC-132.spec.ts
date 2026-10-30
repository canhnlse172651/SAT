import { expect, test } from '@playwright/test';
import { S05, classWithSets, evidence, gvPage, hvPage, shownOptions, shuffleSetX, studentIds } from './helpers';

test('[005:AC-24.2] [005:AC-4.5] TC-132 each attempt gets its own option order, kept on reload and on another device', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  const x = shuffleSetX();
  const d = await classWithSets(gv, [{ title: 'Bộ xáo X', content: x.content }], { students: [hv1!] });
  const setId = d.sets[0]!;

  // 1. HV1 opens S05, "Bắt đầu làm", notes the order of question 1, 2 and sub-question 3.1.
  const { page } = await hvPage(browser, hv1!);
  await page.goto(S05(d.cls, setId));
  await page.getByRole('button', { name: 'Bắt đầu làm' }).click();
  const q1 = await shownOptions(page, 'Câu 1');
  await page.getByRole('button', { name: 'Câu sau' }).click();
  const q2 = await shownOptions(page, 'Câu 2');
  await page.getByRole('button', { name: 'Câu sau' }).click();
  const q31 = await shownOptions(page, 'Câu 3.1');
  await evidence(page, 'TC-132', 1);
  // Every list differs from the authored order; labels A, B, C… follow the order shown.
  for (const [shown, authored] of [
    [q1, x.authored.q1],
    [q2, x.authored.q2],
    [q31, x.authored.q31],
  ] as const) {
    expect(shown.map((o) => o.text)).not.toEqual(authored);
    expect([...shown.map((o) => o.text)].sort()).toEqual([...authored].sort());
    expect(shown.map((o) => o.label)).toEqual('ABCDEF'.slice(0, shown.length).split(''));
  }

  // 2. Question 1: choose one option, then another — the second replaces the first.
  await page.getByRole('button', { name: 'Câu 1 · chưa trả lời' }).click();
  const region = page.getByRole('region', { name: 'Câu 1', exact: true });
  const first = region.getByRole('radio', { name: new RegExp(`^${q1[0]!.label}\\s*${q1[0]!.text}`) });
  const second = region.getByRole('radio', { name: new RegExp(`^${q1[2]!.label}\\s*${q1[2]!.text}`) });
  await first.click();
  await second.click();
  await expect(second).toBeChecked();
  await expect(first).not.toBeChecked();
  await expect(page.getByRole('status').filter({ hasText: /^Đã lưu$/ })).toBeVisible();

  // 3. Reload: same order, choice kept.
  await page.reload();
  await page.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await page.getByRole('button', { name: /^Câu 1 · / }).click();
  expect(await shownOptions(page, 'Câu 1')).toEqual(q1);
  await expect(page.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio', { name: new RegExp(`^${q1[2]!.label}\\s*${q1[2]!.text}`) })).toBeChecked();
  // Another browser session of HV1 ("thiết bị khác"): "Tiếp tục làm" → same orders, choice kept.
  const { page: other } = await hvPage(browser, hv1!);
  await other.goto(S05(d.cls, setId));
  await other.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await other.getByRole('button', { name: /^Câu 1 · / }).click();
  expect(await shownOptions(other, 'Câu 1')).toEqual(q1);
  await expect(other.getByRole('region', { name: 'Câu 1', exact: true }).getByRole('radio', { name: new RegExp(`^${q1[2]!.label}\\s*${q1[2]!.text}`) })).toBeChecked();
  await other.getByRole('button', { name: /^Câu 2 · / }).click();
  expect(await shownOptions(other, 'Câu 2')).toEqual(q2);
  await other.getByRole('button', { name: /^Câu 3 · / }).click();
  expect(await shownOptions(other, 'Câu 3.1')).toEqual(q31);
  await evidence(other, 'TC-132', 2);
});
