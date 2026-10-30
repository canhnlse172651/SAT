/** 005 AC-14.2 / AC-16.7 (2026-10-31): questions are shown 5 per page on S05, S06 and T21 — question n on the same page. */
export const QUESTIONS_PER_PAGE = 5;

export const pageCountOf = (questions: number) =>
  Math.max(1, Math.ceil(questions / QUESTIONS_PER_PAGE));

/** 1-based page of a 0-based question index. */
export const pageOfIndex = (index: number) =>
  Math.floor(Math.max(0, index) / QUESTIONS_PER_PAGE) + 1;

/** 0-based index of the first question of a 1-based page. */
export const firstOfPage = (page: number) => (page - 1) * QUESTIONS_PER_PAGE;

/** The items of one page. */
export const pageSlice = <T>(items: readonly T[], page: number): T[] =>
  items.slice(firstOfPage(page), firstOfPage(page) + QUESTIONS_PER_PAGE);

/** Brings a question (by its `data-q` index inside `root`) to the top of the content area; optionally focuses it (NFR-7). */
export function revealQuestion(root: HTMLElement | null, index: number, focus: boolean) {
  const el = Array.from(root?.querySelectorAll<HTMLElement>('[data-q]') ?? []).find(
    (q) => q.dataset['q'] === String(index),
  );
  if (!el) return;
  // Below the sticky S05 header ("Nộp bài", save state), not under it.
  const head = el.closest('.ex-learn')?.querySelector<HTMLElement>('.ex-learn__head');
  el.style.scrollMarginTop = head ? `${head.offsetHeight + 8}px` : '';
  el.scrollIntoView({ block: 'start' });
  if (focus) el.focus({ preventScroll: true });
}
