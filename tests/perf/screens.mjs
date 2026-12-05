/* global document, window */
// Per-screen scenarios: cold load (readiness mark) + ~25 s of typical interaction, driven like a user.
// Locators use roles / labels / the screens' data-* QA hooks (on under Playwright, see apps/web/src/lib/qa-hooks.ts).
import {
  open,
  api,
  signInNewHv,
  quietMap,
  seedVocabulary,
  setWallet,
  resetWindow,
  collectWindow,
  heap,
  loadSummary,
  waitMark,
  village,
  shot,
  sleep,
  clickAt,
  gpuInfo,
} from './lib.mjs';

/** Waits for the player to start and stop walking (data-village player.walking). */
async function waitWalk(page, { start = 2500, max = 12000, poll = 250 } = {}) {
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < max) {
    const v = await village(page).catch(() => ({}));
    if (v.player?.walking) started = true;
    if (started && !v.player?.walking) break;
    if (!started && Date.now() - t0 > start) break;
    await sleep(poll);
  }
  return { started, ms: Date.now() - t0 };
}

/* ---------------- S26: tap-walk, pan, zoom, Chỉ đường, missions, chat ---------------- */
async function s26Interact(page, log) {
  const vp = page.viewportSize();
  for (const [fx, fy] of [
    [0.7, 0.35],
    [0.3, 0.7],
  ]) {
    await page.mouse.click(vp.width * fx, vp.height * fy);
    log.push(['tapWalk', fx, fy, await waitWalk(page)]);
  }
  for (const [dx, dy] of [
    [-200, 0],
    [0, -150],
    [200, 150],
  ]) {
    await page.mouse.move(vp.width / 2, vp.height / 2);
    await page.mouse.down();
    for (let s = 1; s <= 12; s++) {
      await page.mouse.move(vp.width / 2 + (dx * s) / 12, vp.height / 2 + (dy * s) / 12);
      await sleep(16);
    }
    await page.mouse.up();
    await sleep(300);
  }
  log.push(['pan']);
  for (const n of ['Thu nhỏ', 'Thu nhỏ', 'Phóng to', 'Phóng to', 'Về nhân vật']) {
    const b = page.getByRole('button', { name: n, exact: true });
    if (await b.isVisible().catch(() => false)) {
      await b.click().catch(() => {});
      await sleep(400);
    }
  }
  log.push(['zoom']);
  const guide = async (row, sub) => {
    try {
      await clickAt(page, page.getByRole('button', { name: 'Chỉ đường', exact: true }), 5000);
      await clickAt(page, page.getByRole('menuitem', { name: row, exact: true }), 5000);
      if (sub) await clickAt(page, page.getByRole('menuitem', { name: sub, exact: true }), 5000);
      log.push(['guide', row, sub, await waitWalk(page, { start: 4000, max: 25000, poll: 300 })]);
    } catch (e) {
      log.push(['guide-fail', row, e.message.slice(0, 80)]);
      await page.keyboard.press('Escape');
    }
  };
  await guide('Công viên', 'Hồ và cầu gỗ');
  await guide('Cửa hàng');
  for (const [name, sel] of [
    ['missions', '.missions-button'],
    ['chat', '.city-icons button'],
  ]) {
    try {
      await clickAt(page, page.locator(sel).first(), 5000);
      await sleep(1300);
      await page.keyboard.press('Escape');
      await sleep(500);
      log.push([name]);
    } catch (e) {
      log.push([`${name}-fail`, e.message.slice(0, 80)]);
    }
  }
}

/* ---------------- S23 runner: simple dodge bot ---------------- */
async function gameState(page) {
  const raw = await page
    .locator('[data-game-state]')
    .first()
    .getAttribute('data-game-state')
    .catch(() => null);
  try {
    return JSON.parse(raw ?? 'null');
  } catch {
    return null;
  }
}
async function s23Interact(page, log, ms = 30000) {
  const t0 = Date.now();
  let presses = 0,
    lastPress = 0,
    qAt = null,
    qi = -1;
  while (Date.now() - t0 < ms) {
    const s = await gameState(page);
    if (!s) {
      await sleep(100);
      continue;
    }
    if (s.phase === 'ended') break;
    if (s.phase !== 'running') {
      await sleep(100);
      continue;
    }
    const lane = s.lane;
    let target = null;
    if (s.question && s.question.i !== qi) {
      qi = s.question.i;
      qAt = Date.now();
    }
    const near = (s.next ?? [])
      .filter((r) => r.obstacles)
      .find((r) => r.d - s.distance <= 14 && r.d - s.distance > 0);
    if (s.question && qAt && Date.now() - qAt > 2500) target = s.question.correct - 1;
    else if (near) {
      const kinds = new Map(near.obstacles.map((o) => [o.lane, o.kind]));
      if (kinds.has(lane)) {
        const free = [-1, 0, 1]
          .filter((l) => !kinds.has(l))
          .sort((a, b) => Math.abs(a - lane) - Math.abs(b - lane));
        if (free.length) target = free[0];
        else if (kinds.get(lane) === 'low') {
          await page.keyboard.press('ArrowUp');
          presses++;
        } else if (kinds.get(lane) === 'high') {
          await page.keyboard.press('ArrowDown');
          presses++;
        }
      }
    } else if (Date.now() - lastPress > 1500)
      target = lane === 0 ? (Math.random() < 0.5 ? -1 : 1) : 0;
    if (target !== null && target !== lane && Date.now() - lastPress > 200) {
      await page.keyboard.press(target < lane ? 'ArrowLeft' : 'ArrowRight');
      presses++;
      lastPress = Date.now();
    }
    await sleep(80);
  }
  const s = await gameState(page);
  log.push(['runner', { presses, phase: s?.phase, lives: s?.lives, distance: s?.distance }]);
}

/* ---------------- S24 store: try on 3 items ---------------- */
async function s24Interact(page, log) {
  const groups = page.locator('.store-pick__groups [role="radio"], .store-pick__groups button');
  const items = page.locator('[aria-label="Kệ trưng bày"] button[data-item]');
  const n = await groups.count();
  let tried = 0;
  for (let g = 0; g < Math.min(n, 4) && tried < 3; g++) {
    await groups
      .nth(g)
      .click()
      .catch(() => {});
    await sleep(1200);
    const c = await items.count();
    if (c) {
      await items
        .nth(Math.min(1, c - 1))
        .click()
        .catch(() => {});
      tried++;
      await sleep(1800);
    }
  }
  while (tried < 3) {
    const c = await items.count();
    if (!c) break;
    await items
      .nth(tried % c)
      .click()
      .catch(() => {});
    tried++;
    await sleep(1800);
  }
  log.push(['store', { groups: n, tried }]);
}

/* ---------------- S25 quiz: rules → bet → answer 3 ---------------- */
async function s25ToQuestion(page, log) {
  const chip = page.locator('.quiz-chip', { hasText: /^Thể lệ · Bước/ });
  await chip.waitFor({ timeout: 60000 });
  for (let k = 0; k < 9; k++) {
    const txt = (await chip.textContent({ timeout: 3000 }).catch(() => null)) ?? '';
    if (!/Bước (\d)\/8/.test(txt)) break;
    await page.getByRole('button', { name: 'Tiếp', exact: true }).click();
    await sleep(350);
  }
  await page.getByRole('combobox', { name: 'Cấp HSK' }).selectOption('1');
  await page.getByRole('textbox', { name: 'Số xu cược' }).fill('20');
  await page.getByRole('button', { name: 'Đặt cược', exact: true }).click();
  await page
    .getByRole('alertdialog', { name: 'Xác nhận đặt cược' })
    .getByRole('button', { name: 'Xác nhận cược' })
    .click();
  await page.getByText('Câu 1/20').waitFor({ timeout: 30000 });
  log.push(['quiz-started']);
}
async function s25Interact(page, log) {
  for (let q = 0; q < 3; q++) {
    const s = JSON.parse(
      await page.locator('[data-quiz-state]').first().getAttribute('data-quiz-state'),
    );
    const k = await api(page, 'GET', '/api/dev/game/quiz/current');
    await sleep(2500); // read the question like a user
    await page
      .getByRole('group', { name: 'Đáp án' })
      .locator('button')
      .nth(k.questions[s.i].correct)
      .click();
    const nx = page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ });
    await nx.waitFor({ timeout: 20000 });
    await sleep(2000);
    if (q < 2) await nx.click();
    await sleep(800);
  }
  log.push(['quiz-3-answered']);
}

/* ---------------- S31 story: walk to a speaker + 2 turns ---------------- */
async function story(page) {
  return JSON.parse(
    (await page.locator('[data-screen="S31"][data-story]').getAttribute('data-story')) ?? '{}',
  );
}
async function s31Interact(page, log) {
  const t0 = Date.now();
  await page
    .getByRole('button', { name: /^Nói chuyện với / })
    .last()
    .click({ timeout: 15000 });
  for (let k = 0; k < 120; k++) {
    if ((await story(page)).phase === 'stage') break;
    await sleep(250);
  }
  log.push(['talk', Date.now() - t0]);
  let answered = 0;
  for (let i = 0; i < 200 && answered < 2; i++) {
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]').first();
    if (await right.isVisible().catch(() => false)) {
      await sleep(1500);
      await right.click();
      answered++;
      await sleep(1500);
    } else await sleep(250);
  }
  log.push(['answered', answered, Date.now() - t0]);
}

/* ---------------- S32 temple: walk, sit on a cushion, bow ---------------- */
const temple = (page) =>
  page.evaluate(() => {
    const s = document.querySelector('[data-screen="S32"]');
    const h = document.querySelector('.temple-stage__host');
    const y = h?.getAttribute('data-you')?.split(',');
    return {
      area: h?.getAttribute('data-area') ?? s?.getAttribute('data-area'),
      you: y ? { x: +y[0], z: +y[1], pose: y[2] } : null,
    };
  });
const HALL_X = 40,
  ELEV = (54 * Math.PI) / 180,
  HEAD = 2.32 * 0.72;
/** World point → page pixel, mirroring the temple's fixed camera (same maths as the QA scripts of 024). */
async function toScreen(page, p) {
  const st = await temple(page);
  const host = await page.locator('.temple-stage__host').boundingBox();
  const { width, height } = host;
  const sinE = Math.sin(ELEV),
    cosE = Math.cos(ELEV);
  const hall = st.area === 'hall';
  const box = hall
    ? { x0: HALL_X - 9, x1: HALL_X + 9, z0: -7, z1: 7 }
    : { x0: -9, x1: 9, z0: -7, z1: 7 };
  const wallH = hall ? 6.4 : 6.9;
  const x0 = box.x0 - 0.3,
    x1 = box.x1 + 0.3;
  const top = box.z0 * sinE - wallH * cosE - 0.2,
    bottom = box.z1 * sinE + 0.5;
  const fit = Math.min(width / (x1 - x0), height / (bottom - top));
  const s = width < 1024 ? Math.max(fit, 40) : fit;
  const axis = (want, lo, hi, half) =>
    hi - lo <= half * 2 ? (lo + hi) / 2 : Math.min(Math.max(want, lo + half), hi - half);
  const you = st.you ?? { x: 0, z: 0 };
  const lookX = axis(you.x, x0, x1, width / s / 2);
  const lookZ = axis(you.z * sinE - (HEAD * cosE) / 2, top, bottom, height / s / 2) / sinE;
  return {
    x: host.x + width / 2 + (p.x - lookX) * s,
    y: host.y + height / 2 + (p.z - lookZ) * sinE * s,
  };
}
async function s32Interact(page, log) {
  const t0 = Date.now();
  for (const p of [
    { x: -4, z: 3 },
    { x: 4, z: 2 },
  ]) {
    const q = await toScreen(page, p);
    await page.mouse.click(q.x, q.y);
    await sleep(2500);
  }
  await page.getByRole('button', { name: 'Vào chánh điện' }).click({ timeout: 10000 });
  for (let k = 0; k < 160; k++) {
    const s = await temple(page);
    if (s.area === 'hall' && s.you && Math.abs(s.you.z - 6) < 0.7) break;
    await sleep(250);
  }
  log.push(['hall', Date.now() - t0]);
  await sleep(800);
  const cushion = { x: HALL_X + (0 - 2.5) * 1.5, z: -1.4 + 1.6 * 2 };
  for (let tries = 0; tries < 3; tries++) {
    const q = await toScreen(page, cushion);
    await page.mouse.click(q.x, q.y);
    let ok = false;
    for (let k = 0; k < 80; k++) {
      if ((await temple(page)).you?.pose === 'kneel') {
        ok = true;
        break;
      }
      await sleep(250);
    }
    if (ok) break;
  }
  log.push(['sit', (await temple(page)).you?.pose, Date.now() - t0]);
  const bow = page.getByRole('button', { name: 'Lạy Phật' });
  if (await bow.isVisible().catch(() => false)) {
    await bow.click();
    await sleep(5000);
    log.push(['bowed']);
  }
}

/** ready = readiness probe of lib.mjs INIT; prep = server-side state before opening; after = steps before the measured window. */
export const SCREENS = {
  S26: { url: '/giai-tri', ready: 'village', prep: quietMap, interact: s26Interact },
  S27: {
    url: '/giai-tri/chay-cung-chibi',
    ready: 'lobby',
    prep: seedVocabulary,
    interact: () => sleep(8000),
  },
  S23: {
    url: '/giai-tri/chay-cung-chibi',
    ready: 'lobby',
    prep: seedVocabulary,
    after: async (page, log) => {
      await page
        .getByRole('radio', { name: '3D', exact: true })
        .check()
        .catch(() => {});
      const t = Date.now();
      await page.getByRole('button', { name: 'Vào chơi' }).click();
      await page.waitForFunction(() => window.__perf.marks.game !== undefined, null, {
        timeout: 90000,
        polling: 100,
      });
      log.push(['runReadyMsFromClick', Date.now() - t]);
      for (let k = 0; k < 100; k++) {
        if ((await gameState(page))?.phase === 'running') break;
        await sleep(100);
      }
    },
    interact: s23Interact,
  },
  S24: {
    url: '/tu-hoc/cua-hang',
    ready: 'booth',
    prep: (p) => setWallet(p, 500),
    interact: s24Interact,
  },
  S25: {
    url: '/tu-hoc/tro-choi/ai-la-trieu-phu',
    ready: 'quiz',
    prep: async (p) => {
      await seedVocabulary(p);
      await setWallet(p, 500);
    },
    after: s25ToQuestion,
    interact: s25Interact,
  },
  S31: { url: '/giai-tri/nha-hang', ready: 'story', interact: s31Interact },
  S32: {
    url: '/giai-tri/chua',
    ready: 'temple',
    prep: (p) => setWallet(p, 500),
    interact: s32Interact,
  },
};

/**
 * One screen on a fresh HV and page. Returns { ready, load?, steady?, log, errors, error? }.
 * `measureLoad` = cold load figures; `interact` = the steady-state interaction window.
 */
export async function runScreen(browser, profile, id, { measureLoad, interact, dir }) {
  const sc = SCREENS[id];
  const { ctx, page, cdp, net, errors } = await open(browser, profile);
  const log = [];
  const r = { screen: id, url: sc.url, log, errors };
  try {
    await signInNewHv(browser, page);
    if (sc.prep) await sc.prep(page);
    const t0 = Date.now();
    await page.goto(sc.url, { waitUntil: 'commit' });
    r.readyMark = await waitMark(page, sc.ready, 120000).catch((e) => ({ err: e.message }));
    r.readyMs = Date.now() - t0;
    await sleep(1500);
    if (measureLoad) {
      r.load = await loadSummary(page, net);
      r.gpu = await gpuInfo(page);
      r.heapAfterLoad = await heap(cdp);
      await shot(page, dir, `${profile}-${id}-loaded`);
    }
    if (interact) {
      if (sc.after) await sc.after(page, log);
      await resetWindow(page);
      const sse0 = net.sse.length;
      const tI = Date.now();
      await sc.interact(page, log);
      r.interactMs = Date.now() - tI;
      r.steady = await collectWindow(page);
      r.sseEventsPerSec = +((net.sse.length - sse0) / ((Date.now() - tI) / 1000)).toFixed(2);
      r.heapEnd = await heap(cdp);
      await shot(page, dir, `${profile}-${id}-end`);
    }
  } catch (e) {
    r.error = e.message.slice(0, 400);
    await shot(page, dir, `${profile}-${id}-error`);
  }
  await ctx.close();
  return r;
}
