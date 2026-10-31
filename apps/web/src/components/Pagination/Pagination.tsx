import { useEffect, useRef } from 'react';
import { cx } from '../cx';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons';
import './Pagination.css';

export interface PaginationProps {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  className?: string;
  /** Opt-in (003 NFR-6): keep keyboard focus inside the pager after a change. Default: never touch focus. */
  keepFocus?: boolean;
}

/** Page numbers to show: first, last, and a window around the current page; `null` = ellipsis. */
function pageItems(page: number, count: number): Array<number | null> {
  const wanted = new Set([1, count, page - 1, page, page + 1]);
  const pages = [...wanted].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const items: Array<number | null> = [];
  pages.forEach((p, i) => {
    const prev = pages[i - 1];
    if (prev !== undefined && p - prev > 1) items.push(null);
    items.push(p);
  });
  return items;
}

export function Pagination({
  page,
  pageCount,
  onChange,
  className,
  keepFocus = false,
}: PaginationProps) {
  const nav = useRef<HTMLElement>(null);
  const used = useRef(false);
  // NFR-6 (003): after a page change made from the pager, keyboard focus stays in it; when the button just used is now
  // disabled or gone (e.g. "Trang sau" on the last page), it moves to the current page number.
  useEffect(() => {
    if (!used.current) return;
    used.current = false;
    if (!keepFocus) return;
    const active = document.activeElement;
    const inside = active instanceof HTMLButtonElement && nav.current?.contains(active);
    if (!inside || active.disabled) {
      nav.current
        ?.querySelector<HTMLButtonElement>('[aria-current="page"]')
        ?.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on page change only
  }, [page]);
  if (pageCount <= 1) return null;
  const items = pageItems(page, pageCount);
  const go = (p: number) => {
    used.current = true;
    onChange(p);
  };
  return (
    <nav ref={nav} aria-label="Phân trang" className={cx('pager', className)}>
      <button
        type="button"
        className="pager__btn"
        aria-label="Trang trước"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      >
        <ChevronLeftIcon />
      </button>
      {items.map((item, i) =>
        item === null ? (
          <span key={`gap-${i}`} className="pager__gap" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className="pager__btn"
            aria-label={`Trang ${item}`}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => go(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className="pager__btn"
        aria-label="Trang sau"
        disabled={page >= pageCount}
        onClick={() => go(page + 1)}
      >
        <ChevronRightIcon />
      </button>
    </nav>
  );
}
