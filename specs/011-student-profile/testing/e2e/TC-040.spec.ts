import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { T11, closeAll, evidence, hvPage, myProfile, newGv, savePhoto, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-13.3] TC-040 the HV changed the photo while the GV\'s confirmation was open: "Ảnh đã được học viên thay đổi. Vui lòng xem lại ảnh mới.", viewer shows B, B kept', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const one = await hvPage(browser, hv1.id);
  await one.page.goto('/hv');
  expect((await savePhoto(one.page, 'avatar', '#d62728')).status).toBe(201);
  const a = (await myProfile(one.page)).avatar.url as string;
  const started = Date.now();
  // 1. the GV opens photo A, "Gỡ ảnh" (confirmation open)
  const g = gv.page;
  await g.goto(T11);
  await g.getByRole('button', { name: 'Ảnh đại diện · Học viên Một', exact: true }).click();
  const dlg = g.getByRole('dialog', { name: 'Ảnh đại diện · Học viên Một' });
  const img = dlg.getByRole('img', { name: 'Ảnh đại diện của Học viên Một' });
  await expect(img).toHaveAttribute('src', a);
  await dlg.getByRole('button', { name: 'Gỡ ảnh', exact: true }).click();
  const confirm = g.getByRole('alertdialog', { name: 'Gỡ ảnh' });
  await expect(confirm).toBeVisible();
  // 2. hv1 saves photo B
  expect((await savePhoto(one.page, 'avatar', '#1f77b4')).status).toBe(201);
  const b = (await myProfile(one.page)).avatar.url as string;
  expect(b).not.toBe(a);
  // 3. the GV confirms
  await confirm.getByRole('button', { name: 'Gỡ ảnh', exact: true }).click();
  await expect(dlg.getByRole('alert')).toHaveText('Ảnh đã được học viên thay đổi. Vui lòng xem lại ảnh mới.');
  await expect(img).toHaveAttribute('src', b);
  await expect(g.getByText('Đã gỡ ảnh.', { exact: true })).toHaveCount(0);
  await evidence(g, 'TC-040', 1);
  expect((await myProfile(one.page)).avatar.url, 'B not removed').toBe(b);
  expect((await one.page.request.get(b)).status()).toBe(200);
  const file = process.env.SAT_QA_SERVER_LOG;
  if (file) {
    const lines = readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('"profile.photo.remove"') && l.includes(hv1.id) && JSON.parse(l).time >= started - 5_000);
    console.log(`[TC-040] log: ${lines.map((l) => { const j = JSON.parse(l); return `${j.level} ${j.time} user=${j.userId} url=${j.req?.url} action=${j.action} kind=${j.kind} by=${j.by} result=${j.result}`; }).join(' | ')}`);
  }
});
