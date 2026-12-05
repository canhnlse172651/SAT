import { expect, test } from '@playwright/test';
import { answerUi, closeOpened, evidence, newHv, nextUi, openS25, placeBet, quizState, rulesThrough, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.4] TC-091 Giảm chuyển động: scene "still", không hoạt ảnh khi đổi bảng / câu, mọi chức năng dùng được', async () => {
  const { page } = await newHv({ balance: 100, reducedMotion: true });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('still');
  const anim = () =>
    page.evaluate(() =>
      document.getAnimations().filter((a) => {
        const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
        return !!t?.closest('.quiz') && a.playState === 'running';
      }).length,
    );
  await rulesThrough(page);
  const a1 = await anim();
  await placeBet(page, 10);
  const a2 = await anim();
  await answerUi(page, true);
  await nextUi(page);
  const a3 = await anim();
  console.log('running animations', a1, a2, a3);
  expect(a1 + a2 + a3).toBe(0);
  expect((await quizState(page)).scene).toBe('still');
  await evidence(page, 'TC-091', 1);
});
