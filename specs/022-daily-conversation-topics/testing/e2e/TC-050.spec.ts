/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, api, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const find = (p: any, id: string) => (Array.isArray(p) ? p : (p.situations ?? p.items ?? [])).find((x: any) => (x.id ?? x.situationId) === id);

test('[022:AC-10.1] TC-050 a story stage never records a situation completion: khach-san-2 keeps best 3, story today 3', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await api(page, 'POST', '/api/conversation/progress/khach-san-2', { mistakes: 3 });
  const p1 = await api(page, 'GET', '/api/conversation/progress');
  console.log('[TC-050] progress', JSON.stringify(p1));
  const k1 = find(p1, 'khach-san-2');
  expect(k1).toBeTruthy();
  expect(k1.best).toBe(3);
  // stages 1 – 3 on S31, 5 mistakes in stage 3 (situation 2.2)
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await playStage(page);
  await waitPhase(page, ['await'], 90_000);
  await playStage(page);
  await waitPhase(page, ['await'], 90_000);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  let wrongLeft = 5;
  for (let i = 0; i < 300; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== 3) break;
    if (await page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 3\// }).isVisible().catch(() => false)) break;
    const wrong = page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])');
    if (wrongLeft > 0 && (await wrong.count()) > 0) {
      await wrong.first().click();
      wrongLeft--;
      await page.waitForTimeout(150);
      continue;
    }
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
    if (await right.isVisible().catch(() => false)) await right.click();
    await page.waitForTimeout(200);
  }
  await expect(page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 3\/5/ })).toBeVisible();
  await expect.poll(async () => (await story(page)).saved, { timeout: 15_000 }).toBe('saved');
  await evidence(page, 'TC-050', 1);
  const p2 = await api(page, 'GET', '/api/conversation/progress');
  expect(find(p2, 'khach-san-2').best).toBe(3);
  const s = await api(page, 'GET', '/api/conversation/story?topic=khach-san');
  console.log('[TC-050] story', JSON.stringify(s));
  expect(s.run.stages.map((x: any) => x.n)).toEqual([1, 2, 3]);
  expect(s.run.stages[2].mistakes).toBe(5);
  const all = await api(page, 'GET', '/api/conversation/stories');
  const ks = (Array.isArray(all) ? all : (all.items ?? all.stories ?? [])).find((x: any) => (x.topic ?? x.id) === 'khach-san') ?? all['khach-san'];
  console.log('[TC-050] stories', JSON.stringify(all));
  expect(ks.today).toBe(3);
});
