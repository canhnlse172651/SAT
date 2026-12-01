import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, POINTS, closeOpened, enterHall, evidence, near, newHv, openTemple, panelMessage, tapWorld, temple, waitStill, waitYou, walkTo } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-11.5] [024:NFR-12] TC-077 two HVs tap the same free cushion at once: exactly one sits, the other stops in front of it with the message', async ({ browser }) => {
  test.setTimeout(300_000);
  const a = await newHv(browser, { viewport: HD });
  const b = await newHv(browser, { viewport: HD });
  for (const p of [a.page, b.page]) {
    await openTemple(p);
    await enterHall(p);
  }
  const rounds: { cushion: number; seated: string[]; loserMessage: string | null; loserGap: number; loserPose: string }[] = [];
  for (const id of [14, 3, 20]) {
    // both stand at the hall's door
    for (const p of [a.page, b.page]) await walkTo(p, POINTS.hallIn, 0.4);
    // 1. Cùng lúc chạm cùng một bồ đoàn trống
    await Promise.all([tapWorld(a.page, CUSHIONS[id]!), tapWorld(b.page, CUSHIONS[id]!)]);
    await Promise.all([waitStill(a.page), waitStill(b.page)]);
    await a.page.waitForTimeout(800);
    const sa = await temple(a.page);
    const sb = await temple(b.page);
    const on = (s: typeof sa) => s.you?.pose === 'kneel' && near(s.you, CUSHIONS[id]!, 0.15);
    const seated = [on(sa) ? 'A' : '', on(sb) ? 'B' : ''].filter(Boolean);
    const winner = seated[0] === 'B' ? b.page : a.page;
    const loser = seated[0] === 'B' ? a.page : b.page;
    const ls = seated[0] === 'B' ? sa : sb;
    const msg = (await panelMessage(loser).count()) ? (await panelMessage(loser).innerText()).trim() : null;
    const c = CUSHIONS[id]!;
    rounds.push({ cushion: id, seated, loserMessage: msg, loserGap: ls.you ? Math.hypot(ls.you.x - c.x, ls.you.z - c.z) : -1, loserPose: ls.you?.pose ?? '' });
    await evidence(loser, 'TC-077', `${id}-loser`);
    await evidence(winner, 'TC-077', `${id}-winner`);
    // the winner stands up for the next round
    if (seated.length) {
      await winner.getByRole('button', { name: 'Đứng dậy' }).click();
      await waitYou(winner, (s) => s.you?.pose === 'stand');
    }
  }
  console.log(JSON.stringify(rounds));
  for (const r of rounds) {
    expect(r.seated, `cushion ${r.cushion}: exactly one HV sits`).toHaveLength(1);
    expect(r.loserMessage).toBe('Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.');
    // stops in front of the cushion (its approach point), standing
    expect(r.loserPose).toBe('stand');
    expect(r.loserGap).toBeGreaterThan(0.2);
    expect(r.loserGap).toBeLessThan(1.2);
  }
});
