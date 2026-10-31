import { expect, test } from '@playwright/test';
import {
  ORIGIN,
  S03,
  addSet,
  evidence,
  gvPage,
  hideSection,
  hvPage,
  linkPractice,
  longText,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishSet,
  publishedStep,
  setDeadline,
  vnToday,
} from './helpers';

test('[004:AC-10.3] TC-066 practice buttons at the end of their step follow the set state in the class', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const steps: string[] = [];
  for (let k = 1; k <= 3; k++) steps.push(await publishedStep(page, les.id, `Chủ đề ${k}`, [longText(k, 4)]));
  const sets: Record<string, string> = {};
  for (const name of ['A', 'B', 'C']) {
    sets[name] = await addSet(page, les.id);
    await publishSet(page, les.id, sets[name]!, name);
  }
  sets['D'] = await addSet(page, les.id); // draft
  for (const id of Object.values(sets)) await linkPractice(page, id, steps[1]!);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  await setDeadline(page, cls.id, sets['A']!, vnToday(7));
  await setDeadline(page, cls.id, sets['B']!, vnToday(7));
  const submitted = await hv.page.request.post(`/api/dev/classes/${cls.id}/sets/${sets['B']}/submit`, {
    headers: { Origin: ORIGIN },
    data: {},
  });
  expect(submitted.ok(), await submitted.text()).toBeTruthy();
  const p = hv.page;

  // 1. S03 at step 2.
  await p.goto(S03(cls.id, steps[1]!));
  const step2 = p.getByRole('region', { name: 'Chủ đề 2', exact: true });
  await expect(step2.getByRole('heading', { name: 'Chủ đề 2' })).toBeVisible();
  const a = step2.getByRole('link', { name: 'Luyện tập: A' });
  const b = step2.getByRole('link', { name: 'Luyện tập: B' });
  const c = step2.getByRole('button', { name: 'Luyện tập: C' });
  await expect(a).toBeVisible();
  await expect(c).toBeDisabled();
  await expect(step2.getByText('Chưa mở', { exact: true })).toBeVisible();
  await expect(p.getByText('Luyện tập: D')).toHaveCount(0);
  // At the end of step 2's part, before the name of step 3, in the order of the Bài tập section.
  const practice = step2.locator('.sv-practice');
  const order = await practice.innerText();
  expect(order.indexOf('Luyện tập: A')).toBeLessThan(order.indexOf('Luyện tập: B'));
  expect(order.indexOf('Luyện tập: B')).toBeLessThan(order.indexOf('Luyện tập: C'));
  const lastOfStep2 = await step2.evaluate((s) => s.lastElementChild?.classList.contains('sv-practice'));
  expect(lastOfStep2).toBe(true);
  const pb = (await practice.boundingBox())!;
  const title3 = (await p.getByRole('heading', { level: 2, name: 'Chủ đề 3', exact: true }).boundingBox())!;
  expect(pb.y + pb.height).toBeLessThanOrEqual(title3.y);
  for (const k of [1, 3]) await expect(p.getByRole('region', { name: `Chủ đề ${k}`, exact: true }).getByText(/^Luyện tập:/)).toHaveCount(0);
  await evidence(p, 'TC-066', 1);

  // 2. Each button: A → S05, B → S06, C disabled.
  await a.click();
  await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/bai-tap/${sets['A']}$`));
  await p.goBack();
  await b.click();
  await expect(p).toHaveURL(new RegExp(`/hv/lop/${cls.id}/bai-tap/${sets['B']}/ket-qua$`));
  await p.goBack();
  await expect(c).toBeDisabled();

  // 3. The GV hides the Bài tập section in the class; the HV opens S03 again.
  await hideSection(page, cls.id, les.id, 'exercise');
  await p.goto(S03(cls.id, steps[1]!));
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 2', exact: true })).toBeVisible();
  await expect(p.getByText(/^Luyện tập:/)).toHaveCount(0);
  await evidence(p, 'TC-066', 2);
});
