import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { S09, api, closeAll, curriculum, deadline, evidence, hvPage, newClass, newGv, savePhoto, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-8.1] [011:AC-8.2] [011:AC-8.3] [011:AC-9.1] [011:AC-12.1] TC-025 S12 from S09: cover, avatar, name, only the common class with progress, score, rank; nothing private (screen and response)', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai', { phone: '0922222222', note: 'ghi chú về Hai' });
  const cur = await curriculum(gv.page, [3], { name: 'TC-025 Giáo trình', hsk: 1 });
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-025 HSK1-K12', -1);
  await newClass(gv.page, cur.id, [hv2.id], 'TC-025 HSK1-K13', -1);
  for (const s of cur.sets[0]!) await deadline(gv.page, k12.id, s);
  const one = await hvPage(browser, hv1.id);
  const two = await hvPage(browser, hv2.id);
  await submit(one.page, k12.id, cur.sets[0]![0]!, 9, 10);
  await submit(two.page, k12.id, cur.sets[0]![0]!, 6, 10);
  await submit(two.page, k12.id, cur.sets[0]![1]!, 7, 10);
  await two.page.goto('/hv');
  expect((await savePhoto(two.page, 'avatar', '#9467bd')).status).toBe(201);
  expect((await savePhoto(two.page, 'cover', '#17becf')).status).toBe(201);
  await api(two.page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);

  // what hv2's own S10 shows for K12 (the same numbers must appear on S12)
  const mine = (await api<any>(two.page, 'GET', '/api/me/profile')).classes.find((c: any) => c.id === k12.id);
  // 1. hv1: S09 of K12, tap hv2's name
  const page = one.page;
  const bodies: string[] = [];
  page.on('response', async (r) => {
    if (r.url().includes(`/api/students/${hv2.id}/profile`)) bodies.push(await r.text().catch(() => ''));
  });
  await page.goto(S09(k12.id));
  await page.getByRole('link', { name: /Học viên Hai/ }).first().click();
  await expect(page).toHaveURL(new RegExp(`/hv/hoc-vien/${hv2.id}$`));
  const s12 = page.locator('[data-screen="S12"]');
  await expect(page).toHaveTitle(/Hồ sơ học viên/);
  await expect(s12.getByRole('heading', { level: 1 })).toHaveText('Học viên Hai');
  await expect(s12.getByRole('img', { name: 'Ảnh bìa của Học viên Hai', exact: true })).toBeVisible();
  await expect(s12.getByRole('img', { name: 'Ảnh đại diện của Học viên Hai', exact: true })).toBeVisible();
  await expect(s12.locator('img.pf-cover__img')).toHaveAttribute('src', /profile-photos/);
  await expect(s12.locator('.pf-av img')).toHaveAttribute('src', /profile-photos/);
  await expect(s12.getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(s12.getByRole('heading', { name: 'Lớp học chung (1)' })).toBeVisible();
  const rows = s12.locator('li.pf-class');
  await expect(rows).toHaveCount(1);
  const row = (await rows.innerText()).replace(/\s+/g, ' ');
  console.log(`[TC-025] S12 row: ${row}`);
  expect(row).toContain('TC-025 HSK1-K12');
  expect(row).toContain('Đang học');
  expect(row).toContain('TC-025 Giáo trình');
  expect(row).toMatch(/HSK ?1/);
  expect(row).toContain('67%');
  expect(row).toContain('Bộ bài tập 2/3');
  expect(row).toMatch(/\d{1,3},\d điểm/);
  expect(row).toContain(`${String(mine.standing.score.toFixed(1)).replace('.', ',')} điểm`);
  expect(row).toContain('Hạng 2/2');
  await evidence(page, 'TC-025', 1);
  // nothing private on the screen
  const text = await s12.innerText();
  for (const no of ['TC-025 HSK1-K13', hv2.email, '0922222222', 'ghi chú về Hai', 'Đã kích hoạt', 'TB bài tập', 'TB bài thi', 'Bộ 1.1', 'Nhân vật'])
    expect(text, `S12 shows no "${no}"`).not.toContain(no);
  await expect(s12.locator('canvas, [data-figure]')).toHaveCount(0);
  // 2. … nor in the response
  expect(bodies.length).toBeGreaterThan(0);
  const body = bodies.join('\n');
  console.log(`[TC-025] response: ${body}`);
  for (const no of ['TC-025 HSK1-K13', hv2.email, '0922222222', 'ghi chú về Hai', 'email', 'phone', 'note', 'figure', 'Bộ 1.1', 'average', 'exam', 'locked', 'pending'])
    expect(body, `the response carries no "${no}"`).not.toContain(no);
  const json = JSON.parse(bodies[0]!);
  expect(Object.keys(json).sort(), 'only id, name, photos and common classes').toEqual(['avatar', 'classes', 'cover', 'displayName', 'id']);
  expect(json.classes.map((c: any) => c.name)).toEqual(['TC-025 HSK1-K12']);
  console.log(`[TC-025] class keys: ${Object.keys(json.classes[0]).join(',')}`);
});
