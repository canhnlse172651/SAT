import { expect, test, type Locator } from '@playwright/test';
import {
  evidence,
  freshStudents,
  gvPage,
  hvPage,
  match,
  mcq,
  newClass,
  openBoard,
  order,
  posButton,
  reading,
  scheduledExam,
  startOnScreen,
  uid,
} from './helpers';

// V26-4: below 1024 px the board is the popup of "Câu <n>/<tổng>" (AC-9.9); the top and bottom bars stay on screen.
test('[006:NFR-8] TC-113 360 px: no sideways scroll, timer always visible, touch targets ≥ 44 px, Hanzi ≥ 18 px', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-113 ${uid()}`;
  const long = '我叫小明。我是学生。'.repeat(60);
  const content = {
    instructions: '',
    stepId: null,
    questions: [
      reading('Đọc đoạn văn và trả lời', long, [mcq('小明 là ai?', [{ text: 'Giáo viên' }, { text: 'Học sinh', correct: true }])]),
      match('Nối từ với nghĩa', [['你好', 'xin chào'], ['谢谢', 'cảm ơn']]),
      order('Sắp xếp thành câu', ['我', '是', '越南', '人']),
    ],
  };
  await scheduledExam(page, { name, classIds: [A.id], content });
  const W = 360;
  const H = 740;
  const hv = await hvPage(browser, h!, { viewport: { width: W, height: H } });
  const p = hv.page;
  await startOnScreen(p, name);

  // 1. Scroll the long reading question.
  await p.mouse.move(W / 2, H / 2);
  await p.mouse.wheel(0, 3000);
  await p.waitForTimeout(400);
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const always: [string, Locator][] = [
    ['tên bài thi', p.getByRole('heading', { name, level: 1 })],
    ['đồng hồ', p.getByRole('timer', { name: 'Thời gian còn lại' })],
    ['Nộp bài', p.getByRole('button', { name: 'Nộp bài' })],
    ['Thoát', p.getByRole('button', { name: 'Thoát', exact: true })],
    ['Câu 1/3', posButton(p)],
    ['Câu trước', p.getByRole('button', { name: '‹ Câu trước' })],
    ['Câu sau', p.getByRole('button', { name: 'Câu sau ›' })],
  ];
  for (const [what, loc] of always) await expect(loc, `${what} visible after scrolling`).toBeInViewport({ ratio: 1 });
  await evidence(p, 'TC-113', 1);

  // 2. Open "Câu 1/3"; measure buttons, board numbers, matching items, order tiles; Hanzi size.
  const small: string[] = [];
  const measure = async (what: string, loc: Locator) => {
    const all = await loc.all();
    expect(all.length, `${what} found`).toBeGreaterThan(0);
    for (const b of all) {
      const box = await b.boundingBox();
      if (box && (box.width < 44 || box.height < 44)) small.push(`${what} ${Math.round(box.width)}×${Math.round(box.height)}`);
    }
  };
  const hanzi: number[] = [];
  const fonts = async () =>
    hanzi.push(
      ...(await p.locator('[lang="zh-Hans"]').evaluateAll((els) =>
        els.filter((e) => (e as HTMLElement).offsetParent).map((e) => parseFloat(getComputedStyle(e).fontSize)),
      )),
    );
  await fonts();
  await measure('nút', p.getByRole('button', { name: /^(Nộp bài|Thoát|Câu 1\/3|‹ Câu trước|Câu sau ›)$/ }));
  const board = await openBoard(p);
  await measure('số câu', board.getByRole('button'));
  await evidence(p, 'TC-113', 2);
  await board.getByRole('button', { name: /^Câu 2 · / }).click();
  await measure('mục Nối cặp', p.getByRole('group', { name: /^Cột [AB]$/ }).getByRole('button'));
  await fonts();
  await p.getByRole('button', { name: 'Câu sau ›' }).click();
  await measure('mảnh Sắp xếp', p.getByRole('group', { name: 'Câu 3 · ngân hàng mảnh' }).getByRole('button'));
  await fonts();
  await evidence(p, 'TC-113', 3);
  expect(small, 'touch targets under 44 × 44 px').toEqual([]);
  expect(hanzi.length).toBeGreaterThan(0);
  expect(Math.min(...hanzi), 'smallest Hanzi font size').toBeGreaterThanOrEqual(18);
});
