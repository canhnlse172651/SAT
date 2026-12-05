/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, api, closeOpened, newHv, playStage, sameHvOtherDevice, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

/** Answers right until `k` turns of the stage are answered (or the stage ends). */
async function answerTurns(page: Page, k: number) {
  const s = (await story(page)).stage;
  let done = 0;
  let last = -1;
  for (let i = 0; i < 300 && done < k; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== s) return;
    if ((await page.locator('.conv-option[data-state="open"]').count()) === 3 && st.turn !== last) {
      last = st.turn;
      await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
      done++;
    }
    await page.waitForTimeout(150);
  }
}

async function serverStages(page: Page): Promise<number[]> {
  const r = await api(page, 'GET', '/api/conversation/story?topic=nha-hang');
  return (r.run?.stages ?? []).map((x: any) => x.n);
}

test('[022:NFR-14] TC-144 leaving S31 at 20 points always resumes at the first unfinished stage; nothing lost or doubled; concurrent end saved once', async ({ browser }) => {
  test.setTimeout(900_000);
  const hv = await newHv(browser, { viewport: DESKTOP });
  const other = await sameHvOtherDevice(browser, hv.ctx, { viewport: DESKTOP });
  const kinds = ['mid-stage', 'await', 'interlude', 'saving'] as const;
  const log: string[] = [];
  let pages = [hv.page, other.page];
  for (let i = 0; i < 20; i++) {
    const page = pages[i % 2]!;
    const reopen = pages[(i + (i % 3 === 0 ? 0 : 1)) % 2]!; // same or other browser
    const kind = kinds[i % 4]!;
    await page.goto('/giai-tri/nha-hang');
    await waitPhase(page, ['await', 'finished', 'review'], 90_000);
    if ((await story(page)).phase !== 'await' || ((await serverStages(page)).length >= 4 && kind !== 'mid-stage')) {
      // story finished or about to: start a new run so the points keep coming
      await page.getByRole('button', { name: 'Tùy chọn' }).click();
      await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
      const ok = page.getByRole('button', { name: 'Bắt đầu lại', exact: true });
      if (await ok.isVisible().catch(() => false)) await ok.click();
      await waitPhase(page, ['await']);
    }
    const s0 = (await story(page)).stage;
    if (kind === 'mid-stage') {
      await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
      await waitPhase(page, ['stage'], 30_000);
      await answerTurns(page, 1 + (i % 2));
    } else if (kind === 'await') {
      // nothing more: leave while the stage waits
    } else if (kind === 'interlude') {
      await playStage(page);
      await waitPhase(page, ['interlude', 'await'], 30_000);
    } else {
      // leaving while the stage is being saved: the save is slowed down
      await page.route('**/api/conversation/story/stages', async (r) => {
        await new Promise((res) => setTimeout(res, 1500));
        await r.continue().catch(() => undefined);
      });
      await playStage(page);
    }
    const expectedMin = kind === 'interlude' || kind === 'saving' ? s0 : s0 - 1;
    await page.goto('about:blank');
    await page.unroute('**/api/conversation/story/stages').catch(() => undefined);
    await page.waitForTimeout(2500);
    await reopen.goto('/giai-tri/nha-hang');
    await waitPhase(reopen, ['await'], 90_000);
    const st = await story(reopen);
    const srv = await serverStages(reopen);
    const unique = new Set(srv).size === srv.length && srv.every((n, k) => n === k + 1);
    log.push(`${i} ${kind} s0=${s0} → stage ${st.stage} server ${JSON.stringify(srv)}`);
    expect(unique, `#${i} stages saved once, in order ${JSON.stringify(srv)}`).toBe(true);
    expect(st.stage, `#${i} resumes at the first unfinished stage`).toBe(srv.length + 1);
    expect(srv.length, `#${i} no finished stage lost`).toBeGreaterThanOrEqual(expectedMin);
    if (st.stage > 1) await expect(reopen.getByText(new RegExp(`^Tiếp tục từ chặng ${st.stage}/5: `))).toBeVisible();
  }
  console.log('[TC-144]\n' + log.join('\n'));
  // two browsers finish the same stage at the same time
  pages = [hv.page, other.page];
  for (const p of pages) {
    await p.goto('/giai-tri/nha-hang');
    await waitPhase(p, ['await'], 90_000);
  }
  const k = (await story(pages[0]!)).stage;
  expect((await story(pages[1]!)).stage).toBe(k);
  await Promise.all(pages.map((p) => playStage(p)));
  await pages[0]!.waitForTimeout(3000);
  const srv = await serverStages(pages[0]!);
  console.log('[TC-144] concurrent stage', k, JSON.stringify(srv));
  expect(srv.filter((n) => n === k).length, 'recorded once').toBe(1);
  // saving after the network is back ≤ 10 s
  const p = pages[0]!;
  await p.goto('/giai-tri/nha-hang');
  await waitPhase(p, ['await'], 90_000);
  await p.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(p, ['stage'], 30_000);
  await p.context().setOffline(true);
  await playStage(p);
  await p.waitForTimeout(1500);
  await p.context().setOffline(false);
  const t0 = Date.now();
  await expect.poll(async () => (await story(p)).saved, { timeout: 20_000, intervals: [200] }).toBe('saved');
  const ms = Date.now() - t0;
  console.log('[TC-144] saved after the network came back in', ms, 'ms');
  expect(ms).toBeLessThanOrEqual(10_000);
});
