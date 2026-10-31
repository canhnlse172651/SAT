import { type Page, expect, test } from '@playwright/test';
import {
  S04,
  S11,
  SMOOTH,
  deck,
  evidence,
  fileBlock,
  gvPage,
  hvPage,
  lpProbe,
  newClass,
  newCurriculum,
  newLesson,
  pdf,
  publishLesson,
  publishedStep,
  scrollSettled,
  stepTop,
  text,
  upload,
  webm,
} from './helpers';
import type { QaWindow } from './helpers';

/** Simulated 4G (10 Mbps down, RTT 100 ms) and a mid-range phone CPU (4× slower). Returns the CDP session. */
async function phone(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 100,
    downloadThroughput: (10 * 1024 * 1024) / 8,
    uploadThroughput: (5 * 1024 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  return cdp;
}

const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]!;

// A measurement: no Playwright trace (even without DOM snapshots, recording each of the 120 wheel actions halves the
// measured frame rate — 30 vs 60 fps p95 on the same build), and smooth scrolling on like a phone browser, so a TOC choice
// is measured with the scroll animation AC-14.12 asks for (as TC-053, TC-124, TC-125, TC-127, TC-128).
test.use({ ...SMOOTH, trace: 'off' });

test('[004:NFR-1] [004:NFR-2] TC-098 lesson page of 30 steps / 300 blocks and S04 on a simulated 4G phone', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id, 'Bài 300 khối');
  await page.goto('/gv');
  // Files: a 2 s video, a 3-page PDF, a 200 × 200 photo-like PNG (noise, ~150 KB) — 60 image blocks ≈ 9 MB in all.
  const video = (await upload(page, 'video', 'bai.webm', await webm(page, 2000))).body;
  const doc = (await upload(page, 'document', 'tai-lieu.pdf', pdf(['Trang 1', 'Trang 2', 'Trang 3']))).body;
  const b64 = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 200;
    c.height = 200;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(200, 200);
    for (let i = 0; i < img.data.length; i++) img.data[i] = i % 4 === 3 ? 255 : Math.floor(Math.random() * 256);
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png').split(',')[1]!;
  });
  const image = (await upload(page, 'image', 'anh.png', Buffer.from(b64, 'base64'))).body;
  const lines = Array.from({ length: 100 }, (_, i) => ({ speaker: i % 2 ? 'B' : 'A', hanzi: `你好${i}`, pinyin: 'nǐ hǎo', translation: `Xin chào ${i}` }));
  const cards = Array.from({ length: 200 }, (_, i) => ({ id: `c${i}`, front: '字', pinyin: 'zì', meaning: `nghĩa ${i}` }));
  // 30 steps × 10 blocks = 300: 10 videos (steps 1–10), 10 documents (steps 11–20), 2 images per step, the 100-line
  // dialogue (step 25), the 200-card deck (step 26), text for the rest.
  const steps: string[] = [];
  let blocks = 0;
  for (let k = 1; k <= 30; k++) {
    const b: unknown[] = [text(`<p>Chủ đề ${k}: mở đầu 你好 nǐ hǎo.</p>`, 't0')];
    if (k <= 10) b.push(fileBlock('video', video, `Video ${k}`, 'vd'));
    else if (k <= 20) b.push(fileBlock('document', doc, `Tài liệu ${k}`, 'dc'));
    else if (k === 25) b.push({ id: 'dl', type: 'dialogue', kind: 'dialogue', title: '', lines });
    else if (k === 26) b.push(deck(cards, 'Bộ 200 thẻ'));
    else b.push(text('<p>Ghi chú.</p>', 'tx'));
    b.push(fileBlock('image', image, 'Ảnh a', 'ia'), fileBlock('image', image, 'Ảnh b', 'ib'));
    for (let i = b.length; i < 10; i++) b.push(text(`<p>Chủ đề ${k} · đoạn ${i}: 谢谢 xièxie – cảm ơn.</p>`, `t${i}`));
    blocks += b.length;
    steps.push(await publishedStep(page, les.id, `Chủ đề ${k}`, b));
  }
  expect(blocks).toBe(300);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);
  const p = hv.page;
  await lpProbe(p);
  const cdp = await phone(p);
  let bytes = 0;
  cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
  const tocButton = p.getByRole('button', { name: 'Mục lục' });
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });

  // 1. From S11 tap step 12: TOC button, name of step 12 and its first block. Bytes before any scroll / play.
  const open: number[] = [];
  let firstOpenBytes = 0;
  for (let i = 0; i < 5; i++) {
    await p.goto(S11(cls.id, les.id));
    await p.getByRole('link', { name: /Chủ đề 12$/ }).waitFor();
    if (i === 0) bytes = 0;
    const t0 = Date.now();
    await p.getByRole('link', { name: /Chủ đề 12$/ }).click();
    await expect(tocButton).toBeVisible({ timeout: 15_000 });
    await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 12', exact: true })).toBeInViewport({ timeout: 15_000 });
    await expect(p.getByRole('region', { name: 'Chủ đề 12', exact: true }).getByText('Chủ đề 12: mở đầu')).toBeInViewport();
    open.push(Date.now() - t0);
    if (i === 0) {
      await p.waitForTimeout(3000); // everything the page fetches without the HV scrolling or playing
      firstOpenBytes = bytes;
    }
  }

  // 2. "Mục lục" → step 25: name at the top; highlight after the page stopped scrolling.
  const jump: number[] = [];
  const highlight: number[] = [];
  for (let i = 0; i < 5; i++) {
    await tocButton.click();
    await sheet.getByRole('button', { name: '12. Chủ đề 12' }).click();
    await scrollSettled(p);
    await tocButton.click();
    const t0 = Date.now();
    await sheet.getByRole('button', { name: '25. Chủ đề 25' }).click();
    await expect.poll(async () => {
      const t = await stepTop(p, 'Chủ đề 25');
      return t !== null && t >= 0 && t <= 16;
    }, { intervals: [20], timeout: 10_000 }).toBe(true);
    jump.push(Date.now() - t0);
    await scrollSettled(p);
    // After the page stopped: the HV opens "Mục lục" — time (in the page) until item 25 shows as highlighted. An upper
    // bound: it includes rendering the sheet (the highlight itself was already set when the choice was made).
    highlight.push(
      await tocButton.evaluate(async (btn: HTMLElement) => {
        const t0 = performance.now();
        btn.click();
        for (;;) {
          const cur = document.querySelector('[role="dialog"] button[aria-current="location"]');
          if (cur?.textContent?.startsWith('25. ')) return performance.now() - t0;
          await new Promise((r) => requestAnimationFrame(() => r(null)));
        }
      }),
    );
    await sheet.getByRole('button', { name: 'Đóng' }).click();
  }

  // 3. Scroll the whole page (wheel), frame durations.
  await tocButton.click();
  await sheet.getByRole('button', { name: '1. Chủ đề 1', exact: true }).click();
  await scrollSettled(p);
  // Baseline: frame durations of the idle page on this emulated phone (context for the scrolling figure).
  const idle: number[] = await p.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const out: number[] = [];
        let last = performance.now();
        const tick = (t: number) => {
          out.push(t - last);
          last = t;
          if (out.length < 60) requestAnimationFrame(tick);
          else resolve(out.slice(2));
        };
        requestAnimationFrame(tick);
      }),
  );
  await p.evaluate(() => {
    const w = window as unknown as QaWindow;
    w.__frames = [];
    let last = performance.now();
    w.__fr = true;
    const tick = (t: number) => {
      w.__frames.push(t - last);
      last = t;
      if (w.__fr) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await p.mouse.move(195, 400);
  for (let i = 0; i < 120; i++) {
    await p.mouse.wheel(0, 250);
    await p.waitForTimeout(16);
  }
  const frames: number[] = await p.evaluate(() => {
    const w = window as unknown as QaWindow;
    w.__fr = false;
    return (w.__frames as number[]).slice(2);
  });
  const fps = 1000 / p95(frames);

  // 4. Play a video (step 10).
  await tocButton.click();
  await sheet.getByRole('button', { name: '10. Chủ đề 10' }).click();
  await scrollSettled(p);
  const playStart = await p
    .getByRole('region', { name: 'Chủ đề 10', exact: true })
    .locator('video')
    .evaluate(async (v: HTMLVideoElement) => {
      v.muted = true;
      const t0 = performance.now();
      await new Promise<void>((resolve) => {
        v.addEventListener('playing', () => resolve(), { once: true });
        void v.play();
      });
      return performance.now() - t0;
    });

  // 5. "Pinyin" on the 100-line dialogue (step 25).
  await tocButton.click();
  await sheet.getByRole('button', { name: '25. Chủ đề 25' }).click();
  await scrollSettled(p);
  const toggle: number[] = [];
  const sw = p.getByRole('region', { name: 'Chủ đề 25', exact: true }).getByRole('switch', { name: 'Pinyin' });
  await expect(sw).toBeVisible();
  for (let i = 0; i < 6; i++) {
    toggle.push(
      await sw.evaluate(async (el: HTMLElement) => {
        const t0 = performance.now();
        el.click();
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        return performance.now() - t0;
      }),
    );
  }
  await evidence(p, 'TC-098', 1);

  // 6. S04 with 200 cards: flip / next; marks saved.
  await p.goto(S04(cls.id, steps[25]!, 'k'));
  await expect(p.getByText('Thẻ 1/200')).toBeVisible({ timeout: 15_000 });
  const flip: number[] = [];
  for (let i = 0; i < 10; i++) {
    flip.push(
      await p.evaluate(async (useNext) => {
        const btn = useNext
          ? (document.querySelector('[aria-label="Thẻ sau"]') as HTMLElement)
          : (document.querySelector('.fc-card') as HTMLElement);
        const t0 = performance.now();
        btn.click();
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        return performance.now() - t0;
      }, i % 2 === 1),
    );
  }
  const markSaved: number[] = [];
  for (let i = 0; i < 5; i++) {
    const t0 = Date.now();
    const saved = p.waitForResponse((r) => r.url().includes('/api/learn/marks') && r.status() === 204);
    await p.getByRole('button', { name: 'Đã thuộc', exact: true }).click();
    await saved;
    markSaved.push(Date.now() - t0);
  }

  const report = {
    open: p95(open),
    bytesBeforeScroll: firstOpenBytes,
    jump: p95(jump),
    highlightUpperBound: Math.round(p95(highlight)),
    fpsP95: Math.round(fps),
    idleFpsP95: Math.round(1000 / p95(idle)),
    playStart: Math.round(playStart),
    toggle: Math.round(p95(toggle)),
    flip: Math.round(p95(flip)),
    markSaved: p95(markSaved),
  };
  console.log('NFR-1/2 p95', JSON.stringify(report));
  test.info().annotations.push({ type: 'measurements', description: JSON.stringify(report) });
  expect.soft(report.open, 'S03: TOC, name and first block of step 12').toBeLessThanOrEqual(3000);
  expect.soft(report.bytesBeforeScroll, 'bytes before scrolling / playing').toBeLessThanOrEqual(5 * 1024 * 1024);
  expect.soft(report.jump, 'TOC choice: name at the top').toBeLessThanOrEqual(1000);
  expect.soft(report.highlightUpperBound, 'highlight after the page stopped').toBeLessThanOrEqual(300);
  expect.soft(report.fpsP95, 'scrolling frames per second (p95)').toBeGreaterThanOrEqual(50);
  expect.soft(report.playStart, 'video starts').toBeLessThanOrEqual(4000);
  expect.soft(report.toggle, 'Pinyin switch on 100 lines').toBeLessThanOrEqual(100);
  expect.soft(report.flip, 'flip / next card').toBeLessThanOrEqual(100);
  expect.soft(report.markSaved, 'mark saved').toBeLessThanOrEqual(2000);
});
