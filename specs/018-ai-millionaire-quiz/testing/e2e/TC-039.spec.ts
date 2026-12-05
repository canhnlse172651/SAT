import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openS25, quizState, saveFigure, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-6.1] TC-039 Phần trên ≈ 60 %: trường quay 3D với nhân vật của HV và MC; phần dưới ≈ 40 % chứa "Thể lệ"', async () => {
  const h = await newHv({ balance: 100 });
  await saveFigure(h.page, { base: 'female', hair: 'bun' });
  const page = h.page;
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('3d');
  const studio = page.locator('section[aria-label="Trường quay"]');
  const hv = (await studio.getAttribute('data-hv-figure')) ?? '';
  const mc = (await studio.getAttribute('data-mc-figure')) ?? '';
  console.log('hv', hv, '| mc', mc);
  expect(hv).toContain('Nhân vật: Nữ');
  expect(hv).toContain('Tóc búi');
  expect(mc).toContain('Nhân vật: Nam');
  await expect(page.getByRole('status', { name: 'Lời MC' })).toBeVisible();
  const vp = page.viewportSize()!;
  const top = (await studio.boundingBox())!;
  const bottom = (await page.locator('.quiz__panel').boundingBox())!;
  console.log('top', top.height / vp.height, 'bottom', bottom.height / vp.height);
  expect(Math.abs(top.height / vp.height - 0.6)).toBeLessThanOrEqual(0.02);
  expect(Math.abs(bottom.height / vp.height - 0.4)).toBeLessThanOrEqual(0.02);
  await expect(page.locator('.quiz__panel .quiz-rules')).toBeVisible();
  await evidence(page, 'TC-039', 1);
});
