import { expect, test } from '@playwright/test';
import { type Page } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, openS25, placeBet, playUi, rulesThrough, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 400_000 });
test.use({ actionTimeout: 20_000 });

const SIZES = [{ width: 360, height: 640 }, { width: 430, height: 932 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 }];

async function measure(page: Page, where: string, problems: string[]) {
  const vp = page.viewportSize()!;
  const r = await page.evaluate(() => {
    const box = (e: Element | null) => (e ? e.getBoundingClientRect() : null);
    const studio = box(document.querySelector('section[aria-label="Trường quay"]'));
    const small = Array.from(document.querySelectorAll('.quiz button, .quiz [role="button"]'))
      .filter((e) => (e as HTMLElement).offsetParent && !e.closest('[aria-hidden="true"]') && !e.classList.contains('quiz-answer--hidden'))
      .map((e) => ({ n: (e.getAttribute('aria-label') || (e as HTMLElement).innerText).slice(0, 30), r: e.getBoundingClientRect() }))
      .filter((x) => x.r.width < 44 || x.r.height < 44)
      .map((x) => `${x.n} ${Math.round(x.r.width)}×${Math.round(x.r.height)}`);
    const fs = (sel: string) => Array.from(document.querySelectorAll(sel)).map((e) => parseFloat(getComputedStyle(e).fontSize));
    const answers = Array.from(document.querySelectorAll('.quiz-answers button')).map((e) => e.getBoundingClientRect());
    let overlap = 0;
    for (let i = 0; i < answers.length; i++)
      for (let j = i + 1; j < answers.length; j++) {
        const a = answers[i]!, b = answers[j]!;
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 0 && h > 0) overlap += w * h;
      }
    return {
      top: studio ? studio.height / window.innerHeight : null,
      small,
      barHan: fs('.quiz-bar .quiz-han'),
      btnHan: fs('.quiz-answers .quiz-han'),
      pinyin: fs('.quiz-answers .quiz-pinyin, .quiz-bar [lang="zh-Latn-pinyin"]'),
      hscroll: document.documentElement.scrollWidth > window.innerWidth,
      overlap,
    };
  });
  const tag = `${where} ${vp.width}×${vp.height}`;
  if (r.top === null || Math.abs(r.top - 0.6) > 0.02) problems.push(`${tag}: phần trên ${r.top}`);
  if (r.small.length) problems.push(`${tag}: nút < 44 px: ${r.small.join(', ')}`);
  if (r.barHan.some((x) => x < 28)) problems.push(`${tag}: chữ Hán thanh câu hỏi ${r.barHan}`);
  if (r.btnHan.some((x) => x < 24)) problems.push(`${tag}: chữ Hán nút ${r.btnHan}`);
  if (r.pinyin.some((x) => x < 18)) problems.push(`${tag}: pinyin ${r.pinyin}`);
  if (r.hscroll) problems.push(`${tag}: cuộn ngang`);
  if (r.overlap > 0) problems.push(`${tag}: chồng lấn ${r.overlap}`);
}
const inView = async (page: Page, name: RegExp, problems: string[]) => {
  const b = await page.getByRole('button', { name }).first().boundingBox();
  const vp = page.viewportSize()!;
  if (!b || b.y < 0 || b.y + b.height > vp.height + 1) problems.push(`360×640: ${name} không thấy được khi chưa cuộn (${JSON.stringify(b)})`);
};

test('[018:NFR-7] [018:NFR-8] TC-103 Bố cục, vùng chạm, cỡ chữ, cuộn, chồng lấn, tiêu điểm và axe ở 4 cỡ cửa sổ', async () => {
  const { page } = await newHv({ balance: 1000, viewport: SIZES[0], bypassCSP: true });
  const problems: string[] = [];
  const axe: string[] = [];
  let axeLoaded = true;
  let axeSrc: string | undefined;
  const runAxe = async (where: string) => {
    if (!axeLoaded) return;
    try {
      if (!(await page.evaluate(() => 'axe' in window)))
        await page.addScriptTag({ content: (axeSrc ??= await (await fetch('https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js')).text()) });
      const v: any[] = await page.evaluate(async () =>
        (await (window as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map((x: any) => `${x.id}(${x.nodes.length})`),
      );
      if (v.length) axe.push(`${where}: ${v.join(', ')}`);
    } catch (e) {
      axeLoaded = false;
      console.log('axe-core không tải được:', String(e).slice(0, 120));
    }
  };
  for (const vp of SIZES) {
    await page.setViewportSize(vp);
    await openS25(page);
    await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
    await measure(page, 'Thể lệ', problems);
    if (vp.width === 360) await inView(page, /^Tiếp$/, problems);
    await runAxe(`Thể lệ ${vp.width}`);
    await rulesThrough(page);
    await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeFocused();
    await measure(page, 'Đặt cược', problems);
    if (vp.width === 360) await inView(page, /^Đặt cược$/, problems);
    await runAxe(`Đặt cược ${vp.width}`);
    await placeBet(page, 10);
    await expect(page.locator('.quiz-bar')).toBeFocused();
    await measure(page, 'Câu hỏi', problems);
    if (vp.width === 360) await inView(page, /^Trợ giúp$/, problems);
    await runAxe(`Câu hỏi ${vp.width}`);
    // the help popup: focus on its title, back on "Trợ giúp" when closed
    await btn(page, 'Trợ giúp').click();
    const title = page.getByRole('dialog', { name: 'Trợ giúp' }).getByRole('heading', { name: 'Trợ giúp' });
    await expect(title).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(btn(page, 'Trợ giúp')).toBeFocused();
    await playUi(page, 'w');
    if (vp.width === 360) await inView(page, /^Câu tiếp$/, problems);
    await btn(page, 'Câu tiếp').click();
    await expect(page.locator('.quiz-bar')).toBeFocused();
    await playUi(page, 'ww');
    if (vp.width === 360) await inView(page, /^Xem kết quả$/, problems);
    await btn(page, 'Xem kết quả').click();
    await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeFocused();
    await measure(page, 'Kết quả', problems);
    await runAxe(`Kết quả ${vp.width}`);
    await evidence(page, 'TC-103', vp.width);
  }
  console.log('problems', JSON.stringify(problems, null, 1));
  console.log('axe', axeLoaded ? JSON.stringify(axe, null, 1) : 'không chạy được');
  expect(problems).toEqual([]);
  expect(axeLoaded, 'axe-core').toBe(true);
  expect(axe).toEqual([]);
});
