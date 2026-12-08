import { expect, test, type Page } from '@playwright/test';
import { answerUi, api, btn, closeOpened, evidence, lifeline, mcBubble, newHv, nextUi, quizState, startRound } from './helpers';
import { loseStudio, recordClientEvents, restoreStudio, studioPainted } from './ctx';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

const visibleAnswers = (page: Page) =>
  page.getByRole('group', { name: 'Đáp án' }).locator('button:not([aria-hidden="true"])').count();

async function timerGap(page: Page): Promise<number> {
  const srv = (await api(page, 'GET', '/api/game/quiz')).round;
  const shown = Number(await page.locator('.quiz-timer').first().innerText());
  return Math.abs(shown - srv.question.remainingMs / 1000);
}

test('[018:AC-14.10] [018:NFR-11] TC-132 Mất và trả lại ngữ cảnh đồ họa 5 lần ở câu 2 (sau 50:50): trường quay vẽ lại, lượt và lời MC giữ nguyên, không màn hình lỗi', async () => {
  const { page } = await newHv({ balance: 100 });
  const events = recordClientEvents(page);
  await startRound(page, 10);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('3d');
  await answerUi(page, true);
  await expect(page.locator('section[aria-label="Trường quay"]')).toHaveAttribute('data-mood', 'happy');
  await nextUi(page);
  await lifeline(page, 'fifty');
  await expect.poll(() => visibleAnswers(page)).toBe(2);
  // 1.
  const studio = page.locator('section[aria-label="Trường quay"]');
  const s1 = await quizState(page);
  const mc1 = await mcBubble(page).innerText();
  const fig1 = { hv: await studio.getAttribute('data-hv-figure'), mc: await studio.getAttribute('data-mc-figure') };
  const shot1 = await studio.screenshot();
  console.log('step1', JSON.stringify({ i: s1.i, mood: s1.mood, fiftyUsed: s1.fiftyUsed, mc: mc1, shot: shot1.length }));
  const rounds: string[] = [];
  let errorsSeen = 0;
  for (let n = 0; n < 5; n++) {
    // 2.
    expect(await loseStudio(page)).toBe(true);
    const lostAt = Date.now();
    await page.waitForTimeout(500);
    await expect(page.getByText('Câu 2/20', { exact: true })).toBeVisible();
    expect(await visibleAnswers(page)).toBe(2);
    await expect(btn(page, 'Trợ giúp')).toBeVisible();
    errorsSeen += await page.locator('[data-scene3d="error"]').count();
    const alerts = (await page.getByRole('alert').allInnerTexts()).filter((x) => x.trim());
    expect(alerts, 'không thông báo khi mất ngữ cảnh').toEqual([]);
    const ta = await quizState(page);
    // 3. restore after 1 s (first) / 1 – 2 s (repeats)
    await page.waitForTimeout((n === 0 ? 1000 : 1000 + n * 250) - (Date.now() - lostAt));
    expect(await restoreStudio(page)).toBe(true);
    await page.waitForTimeout(1000);
    errorsSeen += await page.locator('[data-scene3d="error"]').count();
    const s = await quizState(page);
    const shot = await studio.screenshot();
    const painted = await studioPainted(page);
    const gap = await timerGap(page);
    rounds.push(`#${n + 1} scene=${s.scene} panel=${s.panel} i=${s.i} fifty=${s.fiftyUsed} mood=${s.mood} rem=${ta.remainingMs}->${s.remainingMs} shot=${shot.length} distinct=${painted.distinct} gap=${gap.toFixed(2)}`);
    if (n === 0) await evidence(page, 'TC-132', 'sau-tra-lai');
    expect(s.scene).toBe('3d');
    expect(s.panel).toBe('question');
    expect(s.i).toBe(s1.i);
    expect(s.fiftyUsed).toBe(true);
    expect(s.mood).toBe(s1.mood);
    expect(s.roundId).toBe(s1.roundId);
    await expect(mcBubble(page)).toHaveText(mc1);
    expect(await studio.getAttribute('data-hv-figure')).toBe(fig1.hv);
    expect(await studio.getAttribute('data-mc-figure')).toBe(fig1.mc);
    expect(shot.length, 'trường quay được vẽ lại (ảnh không trống)').toBeGreaterThan(shot1.length * 0.5);
    expect(gap, 'đồng hồ lệch ≤ 1 giây').toBeLessThanOrEqual(1);
  }
  console.log(rounds.join('\n'));
  expect(errorsSeen).toBe(0);
  expect(events.length, '0 POST /api/client-events').toBe(0);
  // 5.
  await answerUi(page, true);
  await expect(nextOrDone(page)).toBeVisible();
  await evidence(page, 'TC-132', 'tra-loi');
});

const nextOrDone = (page: Page) => page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ });
