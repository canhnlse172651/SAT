import { useEffect, useRef } from 'react';
import { cx } from '../cx';
import './TableOfContents.css';

export interface TocItem {
  id: string;
  label: string;
  /** A short tag after the label, e.g. "Nháp" (004 AC-7.6). */
  badge?: string;
}

export interface TableOfContentsProps {
  items: readonly TocItem[];
  /** The item highlighted as the current one (exactly one, or none). */
  current: string | null;
  onSelect: (id: string) => void;
  /** Name of the navigation region and its visible title (default "Mục lục"). */
  title?: string;
  /** Show the title above the list (a sheet already shows it in its header). */
  showTitle?: boolean;
  className?: string;
}

/** The nearest ancestor (the list itself included, `stop` excluded) that scrolls vertically. */
function scrollerOf(el: HTMLElement, stop: HTMLElement | null): HTMLElement | null {
  for (let node = el.parentElement; node && node !== stop; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight)
      return node;
  }
  return null;
}

/**
 * Numbered table of contents ("{x}. {label}"), 004 AC-14.10 – AC-14.13: one button per item, the current item marked for
 * screen readers (`aria-current="location"`) and kept visible inside its own scrolling box without moving the page.
 */
export function TableOfContents({
  items,
  current,
  onSelect,
  title = 'Mục lục',
  showTitle = true,
  className,
}: TableOfContentsProps) {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = nav.current;
    const item = Array.from(root?.querySelectorAll<HTMLElement>('[data-toc-id]') ?? []).find(
      (b) => b.dataset['tocId'] === current,
    );
    if (!root || !item) return;
    // Only the box that holds the list scrolls — never the page behind it (scrollIntoView would).
    const box = scrollerOf(item, root.parentElement?.parentElement?.parentElement ?? null);
    if (!box) return;
    const top = item.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const bottom = top + item.offsetHeight;
    if (top < 0) box.scrollTop += top - 8;
    else if (bottom > box.clientHeight) box.scrollTop += bottom - box.clientHeight + 8;
  }, [current]);

  return (
    <nav ref={nav} aria-label={title} className={cx('toc', className)}>
      {showTitle && (
        <p className="toc__title" aria-hidden="true">
          {title}
        </p>
      )}
      <ol className="toc__list">
        {items.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              className={cx('toc__item', item.id === current && 'is-current')}
              aria-current={item.id === current ? 'location' : undefined}
              data-toc-id={item.id}
              onClick={() => onSelect(item.id)}
            >
              <span className="toc__label">
                {i + 1}. {item.label}
              </span>
              {item.badge && <span className="toc__badge">{item.badge}</span>}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
