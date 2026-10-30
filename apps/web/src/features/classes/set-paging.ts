/** 003 AC-19.10 (2026-10-31): the Bài tập tab of S11 — and its T21 copy — shows 10 sets per page when there are more. */
export const SETS_PER_PAGE = 10;

export const setPageCount = (sets: number) => Math.max(1, Math.ceil(sets / SETS_PER_PAGE));
/** 1-based page holding the set at a 0-based position. */
export const setPageOf = (index: number) => Math.floor(Math.max(0, index) / SETS_PER_PAGE) + 1;
