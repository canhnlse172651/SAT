import { type ReactNode, useRef } from 'react';
import { Pagination } from '../../components';
import { SETS_PER_PAGE, setPageCount } from './set-paging';

/**
 * A list of exercise sets as on S11 (003 AC-19.3, AC-19.10): rows in section order numbered over the whole list, 10 per
 * page with "Trang trước" / page numbers / "Trang sau" right under the list, no pager for 1–10 sets.
 */
export function SetList<T>({
  items,
  page,
  onPage,
  keyOf,
  renderRow,
}: {
  items: readonly T[];
  page: number;
  onPage: (page: number) => void;
  keyOf: (item: T) => string;
  /** `n` = number over the whole list (1-based). */
  renderRow: (item: T, n: number) => ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const pages = setPageCount(items.length);
  const current = Math.min(Math.max(1, page), pages);
  const first = (current - 1) * SETS_PER_PAGE;
  return (
    <>
      <ul ref={list} className="hv-list">
        {items.slice(first, first + SETS_PER_PAGE).map((item, i) => (
          <li key={keyOf(item)}>{renderRow(item, first + i + 1)}</li>
        ))}
      </ul>
      <Pagination
        page={current}
        pageCount={pages}
        onChange={(p) => {
          onPage(p);
          list.current?.scrollIntoView({ block: 'nearest' });
        }}
        className="hv-pager"
        keepFocus
      />
    </>
  );
}
