import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { S09, S12, api, closeAll, curriculum, deadline, evidence, hvPage, newClass, newGv, savePhoto, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-11.3] [011:AC-18.4] TC-034 a locked classmate: S12 as usual without any lock sign; S09 still draws the saved figure', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-034 HSK1-K12', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const one = await hvPage(browser, hv1.id);
  const two = await hvPage(browser, hv2.id);
  await submit(one.page, k12.id, cur.sets[0]![0]!, 6, 10);
  await submit(two.page, k12.id, cur.sets[0]![0]!, 9, 10);
  await two.page.goto('/hv');
  expect((await savePhoto(two.page, 'avatar', '#ff7f0e')).status).toBe(201);
  await api(two.page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  const code = (await api<any>(gv.page, 'GET', `/api/dev/profile/${hv2.id}`)).figure as string;
  expect(code).toBeTruthy();
  // 1. the GV locks hv2
  await api(gv.page, 'POST', `/api/students/${hv2.id}/lock`);
  expect((await api<any>(gv.page, 'GET', `/api/students/${hv2.id}`)).status).toBe('locked');
  // 2. hv1: S12 of hv2 and S09 of K12
  const page = one.page;
  await page.goto(S12(hv2.id));
  const s12 = page.locator('[data-screen="S12"]');
  await expect(s12.getByRole('heading', { level: 1 })).toHaveText('Học viên Hai');
  await expect(s12.locator('.pf-av img')).toHaveAttribute('src', /profile-photos/);
  await expect(s12.getByRole('heading', { name: 'Lớp học chung (1)' })).toBeVisible();
  const text = await s12.innerText();
  expect(text).not.toMatch(/khóa|Khóa|Bị khóa|Tạm ngưng/);
  await evidence(page, 'TC-034', 1);
  await page.goto(S09(k12.id));
  const r = await api<any>(page, 'GET', `/api/learn/ranking/${k12.id}`);
  console.log(`[TC-034] hv2 code ${code}; ranking figures ${JSON.stringify(r.figures)}`);
  expect(JSON.stringify(r.figures), 'hv2\'s saved figure is still sent').toContain(code);
  const drawn = page.locator('[data-figures]');
  await expect(drawn).toHaveAttribute('data-figures', new RegExp(code), { timeout: 20_000 });
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-034', 2);
});
