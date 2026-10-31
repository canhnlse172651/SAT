import { type Page, type Response, expect, test } from '@playwright/test';
import { loaded, solidPng, upload } from '../../../005-exercises/testing/e2e/helpers';
import {
  ORIGIN, S07, advanceClock, api, card, evidence, freshStudents, gvPage, hvPage, match, mcq, newClass, otherGvPage, resetClock,
  scheduledExam, serverNow, uid,
} from './helpers';

test.afterEach(async ({ browser }) => {
  await resetClock((await gvPage(browser)).page);
});

/** Every image response of the page: signed exam links and the old `/api/files/<id>` path (which never serves the HV). */
function watchImages(page: Page) {
  const seen: { url: string; status: number }[] = [];
  page.on('response', (r: Response) => {
    const u = new URL(r.url());
    if (/^\/api\/(files\/|learn\/exams\/[^/]+\/files\/)/.test(u.pathname)) seen.push({ url: u.pathname, status: r.status() });
  });
  return seen;
}

test('[006:AC-9.2] [006:AC-14.3] TC-116 HV: exam question images load on S08 (stem, option, Cột B), "Phóng to", Cột B image in the review after the close; no image for others', async ({
  browser,
}) => {
  test.setTimeout(150_000);
  // Precondition: 2 questions with PNG images uploaded by the GV (question image upload of the T22 editor), assigned, open.
  const { page: gv } = await gvPage(browser);
  const [h1, h2] = await freshStudents(gv, 2);
  const A = await newClass(gv, [h1!, h2!]);
  const img = async (name: string, rgb: [number, number, number]) => {
    const r = await upload(gv, name, solidPng(300, 200, rgb));
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    return r.body;
  };
  const stem = await img('de-cau-1.png', [200, 60, 60]);
  const optA = await img('phuong-an-a.png', [60, 160, 60]);
  const colB = await img('cot-b.png', [60, 60, 200]);
  const q1 = mcq('Hình này là gì?', [{ text: 'Màu đỏ', correct: true, image: optA }, { text: 'Màu xanh' }], {
    image: stem,
    explanation: 'Hình màu đỏ',
  });
  const q2 = match('Nối từ với hình', [
    ['你好', 'xin chào'],
    ['蓝色', ''],
  ]);
  Object.assign(q2.pairs[1]!, { bImage: colB });
  const name = `TC-116 Bài thi có hình ${uid()}`;
  const ex = await scheduledExam(gv, { name, classIds: [A.id], content: { instructions: '', stepId: null, questions: [q1, q2] }, dur: 20, closeAfter: 30 });

  // 1. HV (390 px): "Vào thi" → "Bắt đầu làm bài", Câu 1.
  const { page } = await hvPage(browser, h1!);
  const responses = watchImages(page);
  await page.goto(S07);
  await card(page, name).getByRole('button', { name: 'Vào thi' }).click();
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(page.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  const c1 = page.getByRole('region', { name: 'Câu 1', exact: true });
  await expect(c1.getByRole('img', { name: 'Hình của câu 1' })).toBeVisible();
  await expect(c1.getByRole('img', { name: 'Hình phương án A' })).toBeVisible();
  expect(await loaded(page.locator('main img')), 'Câu 1: stem and option A images load').toEqual([300, 300]);
  await evidence(page, 'TC-116', 1);

  // 2. "Phóng to" the question image: the large image shows.
  await c1.getByRole('button', { name: 'Phóng to Hình của câu 1' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('img')).toBeVisible();
  expect(await loaded(dialog.getByRole('img')), 'zoomed image loads').toEqual([300]);
  await evidence(page, 'TC-116', 2);
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(dialog).toHaveCount(0);

  // 3. Answer Câu 1, Câu 2: the Cột B image loads (≤ 96 px), pair, "Phóng to" it, submit.
  await page.getByText('Màu đỏ', { exact: true }).click();
  await page.getByRole('button', { name: 'Câu sau ›' }).click();
  const groupB = page.getByRole('group', { name: 'Cột B' });
  await expect(groupB.locator('img')).toHaveCount(1);
  expect(await loaded(groupB.locator('img')), 'Câu 2: Cột B image loads').toEqual([300]);
  expect(await groupB.locator('img').evaluate((x) => x.getBoundingClientRect().height)).toBeLessThanOrEqual(96);
  await page.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '你好' }).click();
  await groupB.getByRole('button', { name: 'xin chào' }).click();
  await page.getByRole('group', { name: 'Cột A' }).getByRole('button', { name: '蓝色' }).click();
  await groupB.getByRole('button', { name: 'Cột B · hình 1', exact: true }).click();
  await groupB.getByRole('button', { name: 'Phóng to Cột B · hình 1' }).click();
  expect(await loaded(dialog.getByRole('img')), 'zoomed Cột B image loads').toEqual([300]);
  await evidence(page, 'TC-116', 3);
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(page.getByRole('button', { name: 'Câu 2 · đã hoàn thành' })).toBeVisible();
  // No image of the attempt failed or went through the old /api/files path.
  expect(responses.filter((r) => r.status !== 200 || r.url.startsWith('/api/files/')), 'image responses during the attempt').toEqual([]);
  expect(responses.length).toBeGreaterThanOrEqual(3);
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(page.getByText('100/100')).toBeVisible();

  // 4. The exam closes (every attempt submitted): HV opens "Xem kết quả" from S07.
  await advanceClock(gv, ex.closesAtDate.getTime() + 15_000 - (await serverNow(gv)).getTime());
  await page.goto(S07);
  await card(page, name).getByRole('button', { name: 'Xem kết quả' }).click();
  await expect(page.getByRole('heading', { name: 'Từng câu · đáp án và giải thích' })).toBeVisible();
  const rows = page.locator('.ex-review__row');
  await expect(rows).toHaveCount(2);
  // Câu 2: the Cột B image in "Bạn trả lời" and "Đáp án đúng" loads; "Phóng to" opens it.
  const reviewB = rows.nth(1).locator('img');
  await expect(reviewB).toHaveCount(2);
  expect(await loaded(reviewB), 'review: Cột B images load').toEqual([300, 300]);
  await page.getByRole('list', { name: 'Đáp án đúng câu 2' }).getByRole('button', { name: 'Phóng to Hình của 蓝色' }).click();
  expect(await loaded(dialog.getByRole('img')), 'review: zoomed image loads').toEqual([300]);
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await evidence(page, 'TC-116', 4);
  // Expected (TC-116 step 4): the review shows the Cột B image; the stem and the stem / option images are not shown in this part
  // (as S06 of 005, 005 AC-16.2, AC-8.9) — Câu 1 has no image here.
  await expect(rows.nth(0).locator('img'), 'review Câu 1: no stem / option image').toHaveCount(0);
  expect(responses.filter((r) => r.status !== 200 || r.url.startsWith('/api/files/')), 'image responses in the review').toEqual([]);

  // 5. Another HV of the class (no attempt) and outsiders open the link of an image: not found, no image.
  const link = new URL((await reviewB.first().getAttribute('src'))!, ORIGIN).toString();
  const expectNoImage = async (p: Page, who: string, status = 404) => {
    const r = await p.request.get(link);
    expect(r.status(), who).toBe(status);
    expect(r.headers()['content-type'], who).not.toContain('image');
  };
  const own = await page.request.get(link);
  expect(own.status(), 'own link still works for the HV').toBe(200);
  await expectNoImage((await hvPage(browser, h2!)).page, 'other HV of the class, no attempt');
  const other = await otherGvPage(browser);
  await expectNoImage(other.page, 'GV of another workspace');
  const s = await api<{ id: string }>(other.page, 'POST', '/api/students', { displayName: 'HV ngoài', email: `qa006.out.${uid()}@sat.dev` });
  await api(other.page, 'POST', `/api/students/${s.id}/activate`);
  await expect.poll(async () => (await api<{ status: string }>(other.page, 'GET', `/api/students/${s.id}`)).status, { timeout: 15_000 }).toBe('active');
  await expectNoImage((await hvPage(browser, s.id)).page, 'HV of another workspace');
  const anon = await (await browser.newContext({ baseURL: ORIGIN })).newPage();
  await expectNoImage(anon, 'not signed in', 401);
});
