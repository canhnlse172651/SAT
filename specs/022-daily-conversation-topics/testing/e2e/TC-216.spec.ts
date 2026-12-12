import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
import { type Page, expect, test } from '@playwright/test';
import { SCRIPTS } from '../../../../packages/shared/src/conversation/scripts';
import { DESKTOP, closeOpened, evidence, newHv, openTopic, panelHead, playStage, waitPhase, watchInterlude } from './helpers';

test.afterEach(closeOpened);

const SPEC = readFileSync(join(HERE, '..', '..', 'spec.md'), 'utf8');

/** The line table of a new stage in spec §7 "Kịch bản các chặng mới": rows [speaker, hanzi, pinyin, meaning]. */
function specStage(topic: string, n: number): string[][] {
  const head = SPEC.indexOf(`**${topic} · chặng ${n} "`);
  expect(head, `${topic} chặng ${n} in spec §7`).toBeGreaterThan(0);
  const rest = SPEC.slice(head);
  const t0 = rest.indexOf('| Câu |');
  const lines = rest.slice(t0).split('\n');
  const rows: string[][] = [];
  for (const l of lines.slice(2)) {
    if (!l.startsWith('|')) break;
    const c = l.split('|').map((x) => x.trim());
    rows.push([c[2]!.replace(/ \(lượt \d+\)$/, ''), c[3]!, c[4]!, c[5]!]);
  }
  return rows;
}

/** The history's lines of stage `s`: [who, hanzi, pinyin, meaning] (Nghĩa shown). */
async function historyLines(page: Page, s: number): Promise<string[][]> {
  const btn = page.getByRole('button', { name: 'Lịch sử hội thoại' });
  if ((await btn.getAttribute('aria-expanded')) !== 'true') await btn.click();
  const rows = await page.evaluate((stage) => {
    const out: string[][] = [];
    let cur = 0;
    for (const li of Array.from(document.querySelectorAll('.story-history__list > li'))) {
      if (li.classList.contains('story-history__stage')) {
        const m = /Chặng (\d+)/.exec(li.textContent ?? '');
        cur = m ? Number(m[1]) : cur;
        continue;
      }
      if (cur !== stage || !li.classList.contains('story-history__line')) continue;
      const han = li.querySelector('.story-line__han')?.textContent?.trim() ?? '';
      const py = li.querySelector('.story-line__py')?.textContent?.trim() ?? '';
      const who = li.querySelector('.story-line__who')?.textContent?.trim() ?? '';
      const vi = li.querySelector('.story-line__vi')?.textContent?.trim() ?? '';
      out.push([who, han, py, vi]);
    }
    return out;
  }, s);
  await btn.click();
  return rows;
}

async function turnOnMeaning(page: Page) {
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  const sw = page.getByRole('switch', { name: /Nghĩa/ }).or(page.getByRole('checkbox', { name: /Nghĩa/ })).first();
  if (!(await sw.isChecked())) await sw.click();
  await page.keyboard.press('Escape');
}

const STORIES = [
  { topic: 'khach-san', name: 'Khách sạn', n: 5, fresh: [2, 4], source: { 1: 'khach-san-1', 3: 'khach-san-2', 5: 'khach-san-3' }, heads: ['Nhận phòng 入住', 'Gặp nhân viên buồng phòng 客房服务', 'Báo phòng có vấn đề 房间有问题', 'Gọi đồ ăn lên phòng 叫送餐', 'Trả phòng 退房'] },
  { topic: 'ga-tau-san-bay', name: 'Ga tàu', n: 3, fresh: [3], source: { 1: 'ga-tau-san-bay-1', 2: 'ga-tau-san-bay-3' }, heads: ['Mua vé tàu 买火车票', 'Tàu bị trễ 火车晚点了', 'Lên tàu tìm chỗ 上车找座位'] },
  { topic: 'san-bay', name: 'Sân bay', n: 4, fresh: [2, 3, 4], source: { 1: 'ga-tau-san-bay-2' }, heads: ['Làm thủ tục bay 办登机手续', 'Đổi tiền 换钱', 'Mua thẻ SIM 买电话卡', 'Qua cửa xuất cảnh 出境检查'] },
] as const;

for (const st of STORIES)
  test(`[022:AC-11.13] TC-216 ${st.name}: stages, titles and new-stage lines as spec §7 (Nghĩa on)`, async ({ browser }) => {
    test.setTimeout(600_000);
    const { page } = await newHv(browser, { viewport: DESKTOP });
    await openTopic(page, st.topic);
    await turnOnMeaning(page);
    for (let s = 1; s <= st.n; s++) {
      await waitPhase(page, ['await']);
      expect(await panelHead(page)).toContain(`Chặng ${s}/${st.n} · ${st.heads[s - 1]}`);
      await playStage(page);
      const got = await historyLines(page, s);
      if ((st.fresh as readonly number[]).includes(s)) {
        const want = specStage(st.name, s);
        expect(got.map((r) => r[1]), `${st.name} chặng ${s} hanzi`).toEqual(want.map((r) => r[1]));
        expect(got.map((r) => r[2]), `${st.name} chặng ${s} pinyin`).toEqual(want.map((r) => r[2]));
        expect(got.map((r) => r[3]), `${st.name} chặng ${s} meaning`).toEqual(want.map((r) => r[3]));
      } else {
        // a stage whose source is a situation: verbatim the situation's lines (S30 script)
        const src = (st.source as Record<number, string>)[s]!;
        const lines = SCRIPTS[src]!.lines as readonly { hanzi: string; pinyin: string; meaning: string }[];
        expect(got.map((r) => r[1]), `${st.name} chặng ${s} = ${src} hanzi`).toEqual(lines.map((z) => z.hanzi));
        expect(got.map((r) => r[2]), `${st.name} chặng ${s} = ${src} pinyin`).toEqual(lines.map((z) => z.pinyin));
        expect(got.map((r) => r[3]), `${st.name} chặng ${s} = ${src} meaning`).toEqual(lines.map((z) => z.meaning));
      }
      if (s < st.n) {
        // interludes have no HV turn: no option shown while it runs
        const frames = await watchInterlude(page);
        expect(frames.some((f) => f.phase === 'interlude' && /Nghe phương án/.test(f.panel))).toBe(false);
      }
    }
    await evidence(page, 'TC-216', st.topic);
  });
