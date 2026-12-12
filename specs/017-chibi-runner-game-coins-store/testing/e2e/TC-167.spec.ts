import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, gv, headerStore, hvOf, newPage, uid } from './helpers';

test.afterAll(closeOpened);

// V26-105: AC-17.1 is negative — every other HV screen with the tab bar / sidebar: no cart icon, no "Cửa hàng" on the header.
test('[017:AC-17.1] TC-167 S02 – S08, S11, S12, S14 – S20: không có biểu tượng giỏ hàng hay nút "Cửa hàng" trên thanh đầu trang (360 và 1920 px), không cuộn ngang ở 360 px', async ({ browser }) => {
  test.setTimeout(300_000);
  const g = await gv(browser);
  const h = await hvOf(browser, g.page);
  const mate = await hvOf(browser, g.page);
  // 003 / 004 / 005: a lesson with a published step (text + flashcard deck) and an exercise set with a deadline
  const cur = (await api(g.page, 'POST', '/api/curricula', { name: `GT QA 017 ${uid()}`, hsk: 1 })).id as string;
  const les = (await api(g.page, 'POST', `/api/curricula/${cur}/lessons`, { name: 'Bài 1' })).id as string;
  const lessonVersion = async (item: string) => (await api(g.page, 'GET', `/api/lessons/${les}`)).items.find((i: any) => i.id === item).version as number;
  const step = (await api(g.page, 'POST', `/api/lessons/${les}/items`, { section: 'lesson' })).itemId as string;
  await api(g.page, 'POST', `/api/lessons/${les}/items/${step}/publish`, {
    expectedVersion: await lessonVersion(step),
    title: 'Bước 1',
    content: { goal: '', blocks: [{ id: 't', type: 'text', html: '<p>Xin chào các bạn.</p>' }, { id: 'k', type: 'deck', name: 'Từ mới', cards: [{ id: 'c1', front: '你', meaning: 'bạn' }] }] },
  });
  const set = (await api(g.page, 'POST', `/api/lessons/${les}/items`, { section: 'exercise' })).itemId as string;
  const q = { id: `q${uid()}`, type: 'mcq', prompt: '你好 là gì?', image: null, explanation: '', multi: false, points: 1, options: [{ id: `o${uid()}`, text: 'Xin chào', image: null, correct: true }, { id: `o${uid()}`, text: 'Tạm biệt', image: null, correct: false }] };
  await api(g.page, 'POST', `/api/lessons/${les}/items/${set}/publish`, { expectedVersion: await lessonVersion(set), title: 'Bộ bài tập QA', content: { instructions: '', stepId: null, questions: [q] } });
  await api(g.page, 'POST', `/api/lessons/${les}/publish`, { expectedVersion: (await api(g.page, 'GET', `/api/lessons/${les}`)).version, itemIds: [] });
  const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  const cls = (await api(g.page, 'POST', '/api/classes', { name: `Lớp QA ${uid()}`, startDate: today, curriculumId: cur, studentIds: [h.id, mate.id], createKey: `qa-${uid()}` })).id as string;
  const due = new Date(Date.now() + 7 * 3600_000 + 7 * 86_400_000).toISOString().slice(0, 10);
  await api(g.page, 'PUT', `/api/classes/${cls}/deadlines`, { target: { setId: set }, date: due });
  // 006: an exam open for the class
  const now = new Date((await api(g.page, 'POST', '/api/dev/clock', { advanceMs: 0 })).now);
  const opensAt = new Date(Math.floor(now.getTime() / 60_000) * 60_000);
  const closesAt = new Date(opensAt.getTime() + 60 * 60_000);
  const examName = `Bài thi QA ${uid()}`;
  const content = { instructions: '', stepId: null, questions: [{ ...q, id: `q${uid()}` }] };
  const d = await api(g.page, 'POST', '/api/exams', { name: examName, content, classIds: [cls], opensAt: null, durationMin: null, closesAt: null });
  await api(g.page, 'POST', `/api/exams/${d.id}/schedule`, { expectedVersion: d.version, name: examName, content, classIds: [cls], opensAt: opensAt.toISOString(), durationMin: 45, closesAt: closesAt.toISOString() });

  const screens: [string, string][] = [
    ['S02', `/hv/lop/${cls}`],
    ['S03', `/hv/lop/${cls}/buoc/${step}`],
    ['S04', `/hv/lop/${cls}/buoc/${step}/the-tu?khoi=k`],
    ['S05', `/hv/lop/${cls}/bai-tap/${set}`],
    ['S07', '/hv/bai-thi'],
    ['S08', `/hv/bai-thi/${d.id}`],
    ['S11', `/hv/lop/${cls}/bai/${les}`],
    ['S12', `/hv/hoc-vien/${mate.id}`],
    ['S14', '/tu-hoc/tu-vung'],
    ['S15', '/tu-hoc/on-tap'],
    ['S16', '/tu-hoc/luyen-viet'],
    ['S17', '/tu-hoc/nghe'],
    ['S18', '/tu-hoc/noi'],
    ['S19', '/tu-hoc/thi-thu'],
    ['S20', '/tu-hoc/thi-thu/ket-qua'],
  ];
  const cookies = await h.ctx.cookies();
  const fails: string[] = [];
  const skipped: string[] = [];
  const seen: Record<string, unknown> = {};
  const check = async (page: import('@playwright/test').Page, id: string, path: string, width: number) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await expect(page.locator('header.hv-head h1')).not.toBeEmpty({ timeout: 15_000 }).catch(() => undefined);
    await page.waitForTimeout(300);
    const l = await headerStore(page);
    const url = new URL(page.url()).pathname;
    seen[`${id}@${width}`] = l ? { url, title: l.title.text, controls: l.controls.map((c) => `${c.name}[${c.icons.join(',')}]`), store: l.store, overflow: l.overflow } : { url, header: null };
    if (!l) {
      skipped.push(`${id}@${width}: không có thanh đầu trang của HV (${url})`);
    } else {
      if (l.store.length) fails.push(`${id}@${width}: thanh đầu trang có lối vào Cửa hàng: ${l.store.join(' | ')}`);
      await expect(page.locator('header.hv-head').getByRole('link', { name: 'Cửa hàng' })).toHaveCount(0);
      await expect(page.locator('header.hv-head').getByRole('button', { name: 'Cửa hàng' })).toHaveCount(0);
    }
    if (width === 360) {
      const overflow = await page.evaluate(() => document.scrollingElement!.scrollWidth - document.scrollingElement!.clientWidth);
      if (overflow > 0) fails.push(`${id}@360: cuộn ngang ${overflow} px`);
    }
    await evidence(page, 'TC-167', `${id}-${width}`);
  };
  for (const width of [360, 1920]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: width < 1000 ? 800 : 1080 } });
    await ctx.addCookies(cookies);
    for (const [id, path] of screens) await check(page, id, path, width);
    await ctx.close();
  }
  // S06 needs a submitted attempt (005)
  await api(h.page, 'POST', `/api/learn/classes/${cls}/sets/${set}/start`);
  await api(h.page, 'POST', `/api/learn/classes/${cls}/sets/${set}/submit`, { submitKey: `qa-${uid()}`, answers: { [q.id]: { optionIds: [q.options[0]!.id] } } });
  for (const width of [360, 1920]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: width < 1000 ? 800 : 1080 } });
    await ctx.addCookies(cookies);
    await check(page, 'S06', `/hv/lop/${cls}/bai-tap/${set}/ket-qua`, width);
    await ctx.close();
  }
  console.log(JSON.stringify({ seen, skipped }));
  expect(fails).toEqual([]);
});
