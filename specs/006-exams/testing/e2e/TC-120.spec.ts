import { expect, test, type Locator } from '@playwright/test';
import { evidence, freshStudents, gvPage, hvPage, mcq, newClass, reading, scheduledExam, startOnScreen, uid } from './helpers';

test('[006:AC-9.10] TC-120 reading: two columns scrolling on their own from 1024 px, one column below', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const name = `TC-120 ${uid()}`;
  const long = '我叫小明。我是学生。我家有四口人。'.repeat(80);
  const subs = [1, 2, 3].map((n) => mcq(`问题${n}: 小明 là ai?`, [{ text: 'Giáo viên' }, { text: 'Học sinh', correct: true }]));
  const content = {
    instructions: '',
    stepId: null,
    questions: [reading('Đọc đoạn văn và trả lời', long, subs), mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }])],
  };
  await scheduledExam(page, { name, classIds: [A.id], content });
  const hv = await hvPage(browser, h!, { viewport: { width: 1280, height: 800 } });
  const p = hv.page;
  await startOnScreen(p, name);
  await expect(p.getByRole('heading', { name: 'Câu 1/2', exact: true })).toBeVisible();

  const passage = p.getByRole('region', { name: 'Câu 1', exact: true }).getByText(long.slice(0, 30));
  const subList = p.getByRole('list').filter({ has: p.getByRole('region', { name: 'Câu 1.1' }) });
  const scrollTop = (l: Locator) => l.evaluate((e) => e.scrollTop);
  // Scroll positions of the scroll box around each column (the column itself or its nearest scrolling ancestor).
  const box = async (l: Locator) => (await l.boundingBox())!;

  // 1. 1280 px: passage left, sub-questions right.
  await expect(passage).toBeVisible();
  const pa = await box(passage);
  const sb = await box(subList);
  expect(pa.x + pa.width, 'passage left of the sub-questions').toBeLessThanOrEqual(sb.x + 1);
  expect(Math.abs(pa.y - sb.y), 'side by side').toBeLessThan(40);
  // Long passage: it scrolls inside its column.
  expect(await passage.evaluate((e) => e.scrollHeight > e.clientHeight + 300)).toBe(true);
  await p.mouse.move(pa.x + pa.width / 2, pa.y + 150);
  await p.mouse.wheel(0, 800);
  await expect.poll(() => scrollTop(passage)).toBeGreaterThan(0);
  expect(await scrollTop(subList), 'the sub-question column did not move').toBe(0);
  const passageTop = await scrollTop(passage);
  await p.mouse.move(sb.x + sb.width / 2, sb.y + 50);
  await p.mouse.wheel(0, 300);
  await expect.poll(() => scrollTop(subList)).toBeGreaterThan(0);
  expect(await scrollTop(passage), 'the passage column did not move').toBe(passageTop);
  expect(await p.evaluate(() => window.scrollY), 'the page itself did not scroll').toBe(0);
  await evidence(p, 'TC-120', 1);

  // 2. 390 px: the same question in one column, passage above the sub-questions.
  await p.setViewportSize({ width: 390, height: 844 });
  await expect(p.getByRole('button', { name: 'Câu 1/2' })).toBeVisible();
  const pa2 = await box(passage);
  const s1 = await box(p.getByRole('region', { name: 'Câu 1.1' }));
  expect(Math.abs(pa2.x - s1.x), 'one column').toBeLessThan(2);
  expect(pa2.y + pa2.height, 'passage above the sub-questions').toBeLessThanOrEqual(s1.y + 1);
  await evidence(p, 'TC-120', 2);
});
