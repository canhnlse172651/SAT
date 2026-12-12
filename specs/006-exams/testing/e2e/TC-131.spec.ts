import { expect, test, type Locator } from '@playwright/test';
import { e3, evidence, freshStudents, gvPage, hvPage, mcq, newClass, panel, panelBoard, reading, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:NFR-8] TC-131 1280 × 800 and 1024 × 768: top bar and left panel always visible, no sideways scroll, targets ≥ 44 px', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-131 ${uid()}`;
  // A long reading question first, then E3.
  const base = e3();
  const content = {
    ...base,
    questions: [
      reading(
        'Đọc đoạn văn và trả lời',
        '我叫小明。我是学生。我家有四口人。'.repeat(80),
        [1, 2, 3].map((n) => mcq(`问题${n}: 小明 là ai?`, [{ text: 'Giáo viên' }, { text: 'Học sinh', correct: true }])),
      ),
      ...base.questions,
    ],
  };
  await scheduledExam(page, { name, classIds: [A.id], content });
  const hv = await hvPage(browser, h!, { viewport: { width: 1280, height: 800 } });
  const p = hv.page;
  await startOnScreen(p, name);

  for (const [width, height] of [
    [1280, 800],
    [1024, 768],
  ] as const) {
    await p.setViewportSize({ width, height });
    await expect(panel(p)).toBeVisible();
    // 1. Scroll the long reading question (passage, sub-questions, then the card itself).
    const passage = p.getByRole('region', { name: 'Câu 1', exact: true }).getByText('我叫小明。我是学生。', { exact: false }).first();
    const pb = (await passage.boundingBox())!;
    await p.mouse.move(pb.x + 50, pb.y + 100);
    await p.mouse.wheel(0, 1500);
    const sb = (await p.getByRole('region', { name: 'Câu 1.1' }).boundingBox())!;
    await p.mouse.move(sb.x + 50, sb.y + 50);
    await p.mouse.wheel(0, 800);
    await p.mouse.move(width - 20, height - 20);
    await p.mouse.wheel(0, 800);
    await p.waitForTimeout(300);
    const always: [string, Locator][] = [
      ['Thoát', p.getByRole('button', { name: 'Thoát', exact: true })],
      ['Làm bài thi', p.getByRole('heading', { name: 'Làm bài thi', level: 1 })],
      ['tên bài thi', panel(p).getByText(name, { exact: true })],
      ['đồng hồ', panel(p).getByRole('timer', { name: 'Thời gian còn lại' })],
      ['thẻ Câu hỏi', panel(p).getByRole('heading', { name: 'Câu hỏi', exact: true })],
      ['số câu đang xem', panelBoard(p).locator('[aria-current="step"]')],
    ];
    for (const [what, loc] of always) await expect(loc, `${what} visible at ${width} px`).toBeInViewport({ ratio: 1 });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
      `no sideways scroll at ${width} px`,
    ).toBe(true);
    // 2. Touch targets.
    const small: string[] = [];
    const targets = [
      panelBoard(p).getByRole('button'),
      p.getByRole('button', { name: '‹ Câu trước' }),
      p.getByRole('button', { name: 'Câu sau ›' }),
      p.getByRole('button', { name: 'Nộp bài' }),
      p.getByRole('button', { name: 'Thoát', exact: true }),
    ];
    for (const t of targets)
      for (const b of await t.all()) {
        const r = (await b.boundingBox())!;
        if (r.width < 44 || r.height < 44) small.push(`${await b.getAttribute('aria-label') ?? await b.innerText()} ${r.width}×${r.height}`);
      }
    expect(small, `touch targets under 44 × 44 px at ${width} px`).toEqual([]);
    await evidence(p, 'TC-131', width === 1280 ? 1 : 2);
  }
});
