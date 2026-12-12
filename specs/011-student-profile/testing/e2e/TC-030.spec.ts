import { expect, test } from '@playwright/test';
import { S02, api, closeAll, curriculum, evidence, hvPage, newClass, newGv, student, uid } from './part-a';

test.afterEach(closeAll);

test('[011:AC-9.4] [011:AC-9.5] TC-030 "Thành viên": only activated classmates, avatar and name only', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const pending = await student(gv.page, 'Học viên Chưa Kích Hoạt', { activate: false });
  const failed = await student(gv.page, 'Học viên Lỗi Email', { activate: false, email: `reject+${uid()}@qa.invalid` });
  await api(gv.page, 'POST', `/api/students/${failed.id}/activate`).catch(() => undefined);
  await expect.poll(async () => (await api<any>(gv.page, 'GET', `/api/students/${failed.id}`)).status, { timeout: 20_000 }).toBe('failed');
  expect((await api<any>(gv.page, 'GET', `/api/students/${pending.id}`)).status).toBe('pending');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id, pending.id, failed.id], 'TC-030 HSK1-K12', -1);
  const { page } = await hvPage(browser, hv1.id);
  const bodies: string[] = [];
  page.on('response', async (r) => {
    if (r.url().includes(`/api/my-classes/${k12.id}/members`)) bodies.push(await r.text().catch(() => ''));
  });
  await page.goto(S02(k12.id));
  await page.getByRole('button', { name: /^Thành viên \(\d+\)/ }).click();
  const list = page.locator('[data-screen="S02"] ul.hv-list > li');
  await expect(list).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Thành viên (2)' })).toBeVisible();
  const two = list.filter({ hasText: 'Học viên Hai' });
  await expect(two.locator('.avatar[aria-label="Học viên Hai"]')).toBeVisible();
  const t = (await two.innerText()).replace(/\s+/g, ' ').trim();
  console.log(`[TC-030] row: "${t}"`);
  expect(t.replace(/^HH\s*/, ''), 'only the name (and the avatar initials)').toBe('Học viên Hai');
  const text = await page.locator('[data-screen="S02"]').innerText();
  expect(text).not.toContain('Chưa Kích Hoạt');
  expect(text).not.toContain('Lỗi Email');
  await evidence(page, 'TC-030', 1);
  const body = bodies.join('\n');
  console.log(`[TC-030] members response: ${body}`);
  expect(body).not.toContain('Chưa Kích Hoạt');
  expect(body).not.toContain('Lỗi Email');
  expect(body).not.toContain('@');
  const items: any[] = JSON.parse(bodies[0]!).items ?? JSON.parse(bodies[0]!).members ?? JSON.parse(bodies[0]!);
  for (const m of items) expect(Object.keys(m).sort(), 'avatar and name only').toEqual(expect.arrayContaining(['displayName']));
  for (const m of items) for (const k of Object.keys(m)) expect(['id', 'displayName', 'avatarUrl', 'me']).toContain(k);
});
