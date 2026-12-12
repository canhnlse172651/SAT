/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
// IT-I (smoke) helpers: the IT-H helpers plus 005 S05 / 008 S09 / T04 "Xếp hạng" screen steps. Not a test file.
import { type Browser, type Page, expect } from '@playwright/test';
import {
  api,
  call,
  curriculum,
  fourQ,
  newClass,
  scheduledExam,
  seedHv,
  vn,
} from '../IT-H/helpers';

export * from '../IT-H/helpers';

export const S05 = (cls: string, set: string) => `/hv/lop/${cls}/bai-tap/${set}`;
export const S09 = '/hv/xep-hang';
export const T04_RANK = (cls: string) => `/gv/lop-hoc/${cls}?tab=xep-hang`;

/* ---------- 005 / 006 real submissions (preconditions) ---------- */

/** Real 005 submission: option `picks[k]` (0 = A, 1 = B) for question k. */
export async function submitSet(
  hv: Page,
  cls: string,
  setId: string,
  content: any,
  picks: number[],
) {
  const base = `/api/learn/classes/${cls}/sets/${setId}`;
  const s = await call(hv, 'POST', `${base}/start`);
  expect(s.status, JSON.stringify(s.body)).toBeLessThan(300);
  const answers = Object.fromEntries(
    content.questions.map((q: any, k: number) => [
      q.id,
      { optionIds: [q.options[picks[k] ?? 0].id] },
    ]),
  );
  const r = await call(hv, 'POST', `${base}/submit`, { submitKey: crypto.randomUUID(), answers });
  expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  return r.body;
}
/** Real 006 attempt: start and submit with option `picks[k]` for question k of the stored content. */
export async function submitExam(hv: Page, examId: string, content: any, picks: number[]) {
  const holder = `h${Date.now()}${Math.random().toString(36).slice(2)}xxxxxxxx`.slice(0, 40);
  const s = await call(hv, 'POST', `/api/learn/exams/${examId}/start`, { holder });
  expect(s.status, JSON.stringify(s.body)).toBe(200);
  const answers = Object.fromEntries(
    content.questions.map((q: any, k: number) => [
      q.id,
      { optionIds: [q.options[picks[k] ?? 0].id] },
    ]),
  );
  const r = await call(hv, 'POST', `/api/learn/exams/${examId}/submit`, {
    holder,
    submitKey: `k${Date.now()}xxxxxxxxxxxx`,
    answers,
  });
  expect(r.status, JSON.stringify(r.body)).toBe(200);
}

/** The stored content of a set (ids as saved). */
export async function setContentOf(gv: Page, lesson: string, setId: string) {
  const l = await api<any>(gv, 'GET', `/api/lessons/${lesson}`);
  return l.items.find((i: any) => i.id === setId).content;
}

/** "I0x" data of Cô Lan: curriculum, Bài 1 · 你好 (step + "Bộ 1 · Chào hỏi" 4 MCQ 5/2/2/1), class, deadline, exam. */
export async function smokeData(
  gv: Page,
  o: {
    tag: string;
    students: string[];
    deadline: string;
    opensAt: Date;
    closesAt: Date;
    dur?: number;
  },
) {
  const { cur, lesson, step, set } = await curriculum(gv, `HSK1 Giao tiếp IT-${o.tag}`, {
    set: fourQ(),
  });
  const cls = await newClass(gv, `Lớp HSK1-${o.tag} Sáng`, cur, o.students, o.startDate ?? '2026-10-30');
  await api(gv, 'PUT', `/api/classes/${cls.id}/deadlines`, {
    target: { setId: set },
    date: o.deadline,
  });
  const exam = await scheduledExam(gv, {
    name: `Kiểm tra giữa kỳ HSK1 IT-${o.tag}`,
    classIds: [cls.id],
    opensAt: o.opensAt,
    dur: o.dur ?? 45,
    closesAt: o.closesAt,
    content: fourQ(),
  });
  const setContent = await setContentOf(gv, lesson, set!);
  const examContent = (await api<any>(gv, 'GET', `/api/exams/${exam.id}`)).content;
  return { cur, lesson, step, set: set!, cls, exam, setContent, examContent };
}

/* ---------- S05 (HV) ---------- */

/** S05: "Bắt đầu làm" was pressed; answer question k with option letter `picks[k]` and submit ("Nộp bài" ×2). */
export async function doSetOnScreen(hv: Page, picks: string[]) {
  const board = hv.getByRole('navigation', { name: 'Bảng câu hỏi' });
  for (const [k, letter] of picks.entries()) {
    await board.getByRole('button', { name: new RegExp(`^Câu ${k + 1} · `) }).click();
    await hv.getByRole('radio', { name: new RegExp(`^${letter}\\s`) }).check();
  }
  await hv.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  await hv.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
}
/** S08: answer question k with the option whose text starts with `picks[k]` + "." and submit. */
export async function doExamOnScreen(hv: Page, picks: string[]) {
  const board = hv.getByRole('navigation', { name: 'Bảng số câu' });
  for (const [k, letter] of picks.entries()) {
    await board.getByRole('button', { name: new RegExp(`^Câu ${k + 1} · `) }).click();
    const text = letter === 'A' ? 'A. Xin chào' : 'B. Tạm biệt';
    await hv
      .getByRole('button', { name: new RegExp(text) })
      .or(hv.getByText(text, { exact: true }))
      .first()
      .click();
  }
  await hv.getByRole('button', { name: 'Nộp bài' }).click();
  await hv.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
}

/* ---------- S09 / T04 "Xếp hạng" (008) ---------- */

export async function settle(page: Page) {
  await expect(page.getByRole('button', { name: 'Làm mới' })).toBeEnabled({ timeout: 15_000 });
  await expect(page.locator('.skeleton, [class*="skeleton"]')).toHaveCount(0);
}
/** S01 → bottom tab "Xếp hạng" → S09. */
export async function openS09(hv: Page) {
  await hv.goto('/hv');
  await hv
    .getByRole('navigation', { name: 'Thanh tab' })
    .getByRole('link', { name: 'Xếp hạng' })
    .click();
  await expect(hv.locator('[data-screen="S09"]')).toBeVisible();
  await settle(hv);
}
export const summary = (hv: Page) => hv.getByRole('region', { name: 'Tóm tắt Điểm của tôi' });
export const cell = (hv: Page, label: string) =>
  summary(hv).locator('.rk-cell', { has: hv.getByText(label, { exact: true }) });
/** Board rows of S09 "Xếp hạng" in order: podium then list rows → `{ name, rank, score, text }`. */
export async function boardRows(hv: Page) {
  const out: { name: string; rank: string; score: string; text: string }[] = [];
  const pods = hv.locator('.rk-pod');
  const pod: { k: number; name: string; rank: string; score: string; text: string }[] = [];
  for (let i = 0; i < (await pods.count()); i++) {
    const p = pods.nth(i);
    const k = Number(/rk-pod--(\d)/.exec((await p.getAttribute('class')) ?? '')?.[1] ?? 0);
    pod.push({
      k,
      name: (await p.locator('.rk-pod__name').innerText()).replace(/ \(bạn\)$/, '').trim(),
      rank: (await p.locator('.rk-no').innerText()).split('\n')[0]!.replace(/\D.*$/, '').trim(),
      score: (await p.locator('.rk-pod__pts').innerText()).replace(' điểm', '').trim(),
      text: (await p.innerText()).replace(/\s+/g, ' '),
    });
  }
  pod.sort((a, b) => a.k - b.k);
  out.push(...pod.map(({ k: _k, ...r }) => r));
  const rows = hv.locator('.rk-lrow');
  for (let i = 0; i < (await rows.count()); i++) {
    const r = rows.nth(i);
    out.push({
      name: (await r.locator('.rk-lrow__name').innerText()).replace(/\s*Bạn$/, '').trim(),
      rank: (await r.locator('.rk-no').innerText()).replace(/\D.*$/s, '').trim(),
      score: (await r.locator('.rk-lrow__pts').innerText()).trim(),
      text: (await r.innerText()).replace(/\s+/g, ' '),
    });
  }
  return out;
}
/** T04 → tab "Xếp hạng". */
export async function openRankingTab(gv: Page, cls: string) {
  await gv.goto(`/gv/lop-hoc/${cls}`);
  await gv.getByRole('tab', { name: 'Xếp hạng' }).click();
  await expect(gv.locator('[data-screen="T04-xep-hang"]')).toBeVisible();
  await settle(gv);
}
export async function tableRows(gv: Page) {
  const rows = gv.locator('.rk-tbl > tbody > tr:not(.rk-tbl__detail)');
  const out: { rank: string; name: string; avgEx: string; avgExam: string; score: string }[] = [];
  for (let i = 0; i < (await rows.count()); i++) {
    const td = rows.nth(i).locator(':scope > td');
    out.push({
      rank: (await td.nth(0).innerText()).replace(/\D.*$/s, '').trim() || '—',
      name: (await td.nth(1).locator('.strong').innerText()).trim(),
      avgEx: (await td.nth(3).innerText()).trim(),
      avgExam: (await td.nth(4).innerText()).trim(),
      score: (await td.nth(5).innerText()).trim(),
    });
  }
  return out;
}

/* ---------- Cô Lan's I02 data (TC122, reused by TC123) ---------- */

/** I02: class of hv1, hv2 + "Lê Thu Hà" (Chưa kích hoạt); set 31/10 (hv1 9/10, hv2 6/10); exam 09:05–10:00 (hv1 8/10). Clock ends 10:00:15. */
export async function i02Data(browser: Browser, gv: Page, hvPageOf: (id: string) => Promise<Page>) {
  const ids = await seedHv(gv);
  const ha = (
    await api<{ id: string }>(gv, 'POST', '/api/students', {
      displayName: 'Lê Thu Hà',
      email: 'i.le.thu.ha@sat.dev',
    })
  ).id;
  const d = await smokeData(gv, {
    tag: 'I02',
    students: [ids.hv1, ids.hv2, ha],
    deadline: '2026-10-31',
    opensAt: vn('2026-10-31', '09:05'),
    closesAt: vn('2026-10-31', '10:00'),
  });
  const hv1 = await hvPageOf(ids.hv1);
  const hv2 = await hvPageOf(ids.hv2);
  await submitSet(hv1, d.cls.id, d.set, d.setContent, [0, 0, 0, 1]); // 9/10
  await submitSet(hv2, d.cls.id, d.set, d.setContent, [0, 1, 1, 0]); // 6/10
  return { ...d, ids, ha, hv1, hv2, browser };
}
