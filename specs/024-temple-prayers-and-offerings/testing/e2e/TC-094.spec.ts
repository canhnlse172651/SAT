import { expect, test } from '@playwright/test';
import { api, closeOpened, dismissMapBoxes, enterHall, evidence, gv, newHv, openTemple, prayApi, sitOn, uid } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.1] TC-094 Học viên Hai sees no sign of Một\'s prayers or temple visit on S09, S10, S12 or S26 "Kênh chung"', async ({ browser }) => {
  test.setTimeout(180_000);
  // Học viên Một và Hai cùng một lớp (so that S09 / S12 show Một to Hai)
  const mot = await newHv(browser);
  const hai = await newHv(browser);
  const t = await gv(browser);
  const cur = await api<{ id: string }>(t.page, 'POST', '/api/curricula', { name: `QA 024 GT ${uid()}`, hsk: 1 });
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const cls = await api<{ id: string }>(t.page, 'POST', '/api/classes', {
    name: `QA 024 Lớp ${uid()}`,
    startDate: today,
    curriculumId: cur.id,
    studentIds: [mot.id, hai.id],
    createKey: crypto.randomUUID(),
  });
  // Học viên Một đã tới chùa và cầu nguyện
  const secret = `Một cầu cho bà ngoại ${Date.now()}`;
  await openTemple(mot.page);
  await enterHall(mot.page);
  await sitOn(mot.page, 9);
  expect((await prayApi(mot.page, secret)).status).toBe(201);
  const forbidden = [secret, 'cầu nguyện', 'Cầu nguyện', 'chùa', 'Chùa', 'cúng dường', 'Cúng dường', 'lạy Phật', 'Lạy Phật'];
  const clean = async (where: string) => {
    const text = await hai.page.locator('body').innerText();
    for (const f of forbidden) expect(text, `${where}: "${f}"`).not.toContain(f);
  };
  // 1. Học viên Hai mở S09 (bảng xếp hạng)
  await hai.page.goto('/hv/xep-hang');
  await hai.page.waitForLoadState('networkidle');
  await expect(hai.page.getByRole('heading', { name: 'Xếp hạng', exact: true })).toBeVisible();
  await clean('S09');
  await evidence(hai.page, 'TC-094', 'S09');
  // S12 (hồ sơ của Một)
  await hai.page.goto(`/hv/hoc-vien/${mot.id}`);
  await hai.page.waitForLoadState('networkidle');
  await expect(hai.page.getByText(mot.name).first()).toBeVisible();
  await clean('S12');
  await evidence(hai.page, 'TC-094', 'S12');
  // S10 (hồ sơ — Hai's own page, and Một's own S10 as Hai would see it if it were shown)
  await hai.page.goto('/hv/ho-so');
  await hai.page.waitForLoadState('networkidle');
  await clean('S10 (Hai)');
  await evidence(hai.page, 'TC-094', 'S10');
  // S26 "Kênh chung"
  await hai.page.goto('/giai-tri');
  await dismissMapBoxes(hai.page);
  await hai.page.getByRole('button', { name: /Kênh chung/ }).first().click();
  await hai.page.waitForTimeout(1500);
  const panel = await hai.page.getByRole('region', { name: 'Bảng chat' }).innerText();
  for (const f of forbidden) expect(panel, `S26 Kênh chung: "${f}"`).not.toContain(f);
  expect(panel).not.toContain(mot.name);
  await evidence(hai.page, 'TC-094', 'S26');
  expect(cls.id).toBeTruthy();
});
