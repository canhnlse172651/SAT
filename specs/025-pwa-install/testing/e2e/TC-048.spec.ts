import { expect, test, type Page } from '@playwright/test';
import { doSet, itemOf } from '../../../005-exercises/testing/e2e/helpers';
import { scheduledExam } from '../../../006-exams/testing/e2e/helpers';
import { DESKTOP, closeOpened, evidence, fullCourse, gvPage, hvPage } from './helpers';

test.afterEach(closeOpened);

/** A way out of the screen: the GV sidebar / HV tab bar, or the screen's own exit button / link. */
const EXIT = /^(Quay lại|Quay lại bản đồ|Về trang lớp|Về trang bài|Về lớp|Thoát|Về Dashboard|Về bản đồ)/;
async function wayOut(page: Page, role: 'GV' | 'HV') {
  await page.waitForTimeout(1500);
  const nav =
    role === 'GV'
      ? page.getByRole('navigation', { name: 'Điều hướng chính' })
      : page.getByRole('navigation', { name: 'Thanh tab' });
  const navOk = await nav.isVisible().catch(() => false);
  const exits = await page
    .getByRole('button', { name: EXIT })
    .or(page.getByRole('link', { name: EXIT }))
    .evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null || getComputedStyle(e).position === 'fixed').map((e) => e.getAttribute('aria-label') || e.textContent?.trim()));
  return { navOk, exits };
}

test('[025:AC-8.3] TC-048 installed app: every GV / HV screen has the sidebar / tab bar or its own way back — no dead end', async ({ browser }) => {
  test.setTimeout(300_000);
  const g = await gvPage(browser, { viewport: DESKTOP, installed: true });
  const d = await fullCourse(g.page);
  const exam = await scheduledExam(g.page, { classIds: [d.cls], dur: 45, closeAfter: 120 });
  const h = await hvPage(browser, { installed: true }, d.students[0]);
  const setContent = (await itemOf(g.page, d.les, d.set)).content;
  await doSet(h.page, d.cls, d.set, {
    [setContent.questions[0].id]: { optionIds: [setContent.questions[0].options.find((o: { correct: boolean }) => o.correct).id] },
  });
  const report: Record<string, { navOk: boolean; exits: (string | null | undefined)[] }> = {};
  // 1. GV mở T03, T04, T06, T07, T15, T16, T22
  const gvScreens: [string, string][] = [
    ['T03', '/gv/lop-hoc/tao-moi'],
    ['T04', `/gv/lop-hoc/${d.cls}`],
    ['T06', `/gv/giao-trinh/${d.cur}`],
    ['T07', `/gv/giao-trinh/${d.cur}/bai/${d.les}/bai-hoc`],
    ['T15', `/gv/hoc-vien/${d.students[0]}`],
    ['T16', `/gv/bai-thi/${exam.id}/ket-qua`],
    ['T22', `/gv/bai-thi/${exam.id}`],
  ];
  for (const [id, path] of gvScreens) {
    await g.page.goto(path);
    report[id] = await wayOut(g.page, 'GV');
  }
  await evidence(g.page, 'TC-048', 'T22');
  // 2. HV mở S02 – S12, S24, S26, S28, S32
  const hvScreens: [string, string][] = [
    ['S02', `/hv/lop/${d.cls}`],
    ['S03', `/hv/lop/${d.cls}/buoc/${d.step}`],
    ['S04', `/hv/lop/${d.cls}/buoc/${d.step}/the-tu`],
    ['S05', `/hv/lop/${d.cls}/bai-tap/${d.set}`],
    ['S06', `/hv/lop/${d.cls}/bai-tap/${d.set}/ket-qua`],
    ['S07', '/hv/bai-thi'],
    ['S08', `/hv/bai-thi/${exam.id}`],
    ['S09', '/hv/xep-hang'],
    ['S10', '/hv/ho-so'],
    ['S11', `/hv/lop/${d.cls}/bai/${d.les}`],
    ['S12', `/hv/hoc-vien/${d.students[1]}`],
    ['S24', '/tu-hoc/cua-hang'],
    ['S26', '/giai-tri'],
    ['S28', '/giai-tri/so-may-man'],
    ['S32', '/giai-tri/chua'],
  ];
  for (const [id, path] of hvScreens) {
    await h.page.goto(path);
    if (id === 'S26' || id === 'S32' || id === 'S24') await h.page.waitForTimeout(4000);
    report[id] = await wayOut(h.page, 'HV');
    if (['S04', 'S08', 'S24', 'S28', 'S32'].includes(id)) await evidence(h.page, 'TC-048', id);
  }
  console.log('TC-048', JSON.stringify(report));
  for (const [id, r] of Object.entries(report)) expect(r.navOk || r.exits.length > 0, `${id}: ${JSON.stringify(r)}`).toBe(true);
});
