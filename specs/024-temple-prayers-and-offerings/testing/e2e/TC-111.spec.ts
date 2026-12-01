import { expect, test } from '@playwright/test';
import { HD, POINTS, closeOpened, enterHall, evidence, judged, newHv, openTemple, pixelDiff, toScreen } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-5.1] [024:AC-5.3] TC-111 the Buddha statue close up (DPR 3): rounded chibi-like, face, black snail-shell curls without a fringe, ears, robe and sash, beads, dhyāna mudrā, soles and toes, lotus throne; still after 3 s', async ({ browser }) => {
  test.setTimeout(120_000);
  // Ở "Chánh điện", cửa sổ 1280 × 720, deviceScaleFactor 3
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 3 });
  await openTemple(page);
  await enterHall(page);
  await page.waitForTimeout(1500);
  // 1. Chụp ảnh "Chánh điện"
  await evidence(page, 'TC-111', 1);
  // 2. Phóng to vùng tượng Phật (a crop of the DPR 3 picture)
  const top = await toScreen(page, POINTS.buddha, 5.2);
  const foot = await toScreen(page, POINTS.buddha, 0);
  const clip = { x: top.x - 140, y: Math.max(61, top.y - 75), width: 280, height: foot.y - Math.max(61, top.y - 75) + 40 };
  await evidence(page, 'TC-111', 'statue', clip);
  const head = { x: top.x - 60, y: Math.max(61, top.y - 70), width: 120, height: 120 };
  await evidence(page, 'TC-111', 'head', head);
  const a = await page.screenshot({ clip });
  // 3. Chụp lại sau 3 giây
  await page.waitForTimeout(3000);
  await evidence(page, 'TC-111', 3);
  await evidence(page, 'TC-111', 'statue-3s', clip);
  const b = await page.screenshot({ clip });
  const d = await pixelDiff(page, a, b, 8);
  console.log('statue crop', JSON.stringify(clip), 'changed px', d.diff, 'of', d.total);
  // the statue does not move (no motion, no effect); the incense smoke on the altar below is outside the statue's body
  expect(d.diff / d.total).toBeLessThan(0.01);
  // QA run 2026-12-01-0429, screenshots TC-111-1, -statue, -head, -statue-3s (1280 × 720, DPR 3) — §7 "Chánh điện" #1 (V26-68)
  judged('TC-111', {
    'gentle, rounded chibi-like figure': true,
    'big round head (width only a little less than height, not oval), no puffed cheeks': true,
    'closed eyes (curved lids), curved brows, small nose, red ūrṇā dot between the brows': true,
    // TC-111-head / -statue: no mouth / smile can be made out under the nose, even at DPR 3
    'a slight smile (mouth)': false,
    'black hair of snail-shell curls over the crown and back of the head': true,
    // the curls rise as one tall dome: no separate bun with a small knob on top is visible
    'uṣṇīṣa: a bun of curls with a small knob on top': false,
    'no fringe: the forehead is bare, the curls start high on the crown': true,
    'small ears slightly out from the head, long earlobes': true,
    'slender body, narrow sloping shoulders': true,
    // mirrored: the robe and the sash start at the statue's RIGHT shoulder (the viewer's left) and end at its LEFT hip
    "darker gold robe over the statue's left shoulder, right shoulder bare": false,
    "a sash across the chest from the statue's left shoulder to its right hip": false,
    'the sash has a red edge and a row of gold dots': true,
    'beads at the neck and bead bracelets on both wrists': true,
    'hands in the lap, right on left, thumbs touching (dhyāna mudrā)': true,
    'both soles turned up in front, toes visible': true,
    'lotus throne: octagonal stone base, two rings of pink petals, gold seat': true,
    'steps 1 and 3 identical at the statue (no motion, no effect)': true,
  });
});
