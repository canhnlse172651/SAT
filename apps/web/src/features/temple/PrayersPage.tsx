import { vnDayKey } from '@sat/shared';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  DatePicker,
  EmptyState,
  ErrorState,
  Pagination,
  Select,
  Skeleton,
  TextField,
} from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { LibraryNav } from '../library/LibraryNav';
import { vnStamp } from './temple-format';
import { NO_FILTERS, type PrayerFilters, usePrayersStore } from './prayers-store';
import { PRAYERS_TEXT } from './temple-text';
import './temple.css';

const SEARCH_DELAY_MS = 300;

/** 'YYYY-MM-DD' (Vietnam) ↔ the DatePicker's value (00:00 Vietnam time). */
const toDate = (day: string): Date | null => (day ? new Date(`${day}T00:00:00+07:00`) : null);
const toDay = (d: Date | null): string => (d ? vnDayKey(d) : '');

/**
 * T29 "Lời cầu nguyện" (024 REQ-12, REQ-13): every prayer of the workspace's HVs, newest first, 20 per page — time, the
 * HV's name, the prayer as plain text (wrapped, never cut), "Chưa đọc" / "Đã đọc" with its toggle; search by text or name,
 * filters by HV and by day range, "Tổng" and "Chưa đọc" counts. Nothing can be edited, hidden, deleted or exported.
 */
export function PrayersPage() {
  useDocumentTitle(PRAYERS_TEXT.title);
  const status = usePrayersStore((s) => s.status);
  const data = usePrayersStore((s) => s.data);
  const page = usePrayersStore((s) => s.page);
  const filters = usePrayersStore((s) => s.filters);
  const saving = usePrayersStore((s) => s.saving);
  const markError = usePrayersStore((s) => s.markError);
  const load = usePrayersStore((s) => s.load);
  const setRead = usePrayersStore((s) => s.setRead);
  const reset = usePrayersStore((s) => s.reset);
  const [q, setQ] = useState('');
  const timer = useRef<number | null>(null);

  useEffect(() => {
    reset();
    void load(1, NO_FILTERS);
    return () => reset();
  }, [load, reset]);

  const apply = (next: Partial<PrayerFilters>) => void load(1, { ...filters, ...next });
  const onSearch = (value: string) => {
    setQ(value);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => apply({ q: value }), SEARCH_DELAY_MS);
  };
  const clear = () => {
    setQ('');
    void load(1, NO_FILTERS);
  };

  const badRange = !!filters.from && !!filters.to && filters.from > filters.to;
  const filtered = !!filters.q.trim() || !!filters.student || !!filters.from || !!filters.to;
  const studentOptions = useMemo(
    () => [
      { value: '', label: PRAYERS_TEXT.allStudents },
      ...(data?.students ?? []).map((s) => ({ value: s.id, label: s.name })),
    ],
    [data?.students],
  );
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <section className="prayers">
      <header className="page-head">
        <div className="page-head__text">
          <h1>{PRAYERS_TEXT.title}</h1>
          <p className="page-sub">{PRAYERS_TEXT.intro}</p>
        </div>
      </header>
      <LibraryNav />

      {status === 'error' ? (
        <ErrorState
          title={PRAYERS_TEXT.loadFailed}
          message=""
          onRetry={() => void load(page, filters)}
        />
      ) : !data ? (
        <Skeleton height={320} />
      ) : data.workspaceTotal === 0 ? (
        <>
          <p className="prayers-counts">
            <span>{PRAYERS_TEXT.total(0)}</span>
          </p>
          <EmptyState title={PRAYERS_TEXT.empty} />
        </>
      ) : (
        <>
          <p className="prayers-counts" aria-live="polite">
            <span>{PRAYERS_TEXT.total(data.workspaceTotal)}</span>
            <span>{PRAYERS_TEXT.unread(data.unread)}</span>
          </p>
          <div className="prayers-filters">
            <TextField
              label={PRAYERS_TEXT.search}
              type="search"
              value={q}
              onChange={(e) => onSearch(e.target.value)}
            />
            <Select
              label={PRAYERS_TEXT.student}
              options={studentOptions}
              value={filters.student}
              onChange={(e) => apply({ student: e.target.value })}
            />
            <DatePicker
              label={PRAYERS_TEXT.from}
              value={toDate(filters.from)}
              onChange={(d) => apply({ from: toDay(d) })}
            />
            <DatePicker
              label={PRAYERS_TEXT.to}
              value={toDate(filters.to)}
              onChange={(d) => apply({ to: toDay(d) })}
            />
            <Button variant="ghost" onClick={clear} disabled={!filtered && !q}>
              {PRAYERS_TEXT.clear}
            </Button>
            {badRange && (
              <p className="prayers-filters__range-error" role="alert">
                {PRAYERS_TEXT.badRange}
              </p>
            )}
          </div>
          {filtered && (
            <p className="prayers-found" aria-live="polite">
              {PRAYERS_TEXT.found(data.total)}
            </p>
          )}
          {data.items.length === 0 ? (
            <div className="empty">
              <p>{PRAYERS_TEXT.noMatch}</p>
              <Button variant="outline" onClick={clear}>
                {PRAYERS_TEXT.clear}
              </Button>
            </div>
          ) : (
            <div className="card">
              <table className="tbl prayers-table">
                <caption className="sr-only">{PRAYERS_TEXT.title}</caption>
                <thead>
                  <tr>
                    <th scope="col">{PRAYERS_TEXT.colTime}</th>
                    <th scope="col">{PRAYERS_TEXT.colStudent}</th>
                    <th scope="col">{PRAYERS_TEXT.colText}</th>
                    <th scope="col">{PRAYERS_TEXT.colStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((r) => (
                    <tr
                      key={r.id}
                      className={r.read ? 'prayers-row' : 'prayers-row prayers-row--unread'}
                    >
                      <td className="prayers-when">
                        <time dateTime={r.at}>{vnStamp(r.at)}</time>
                      </td>
                      <td className="prayers-who">{r.studentName}</td>
                      <td>
                        <p className="prayers-text">{r.text}</p>
                      </td>
                      <td>
                        <div className="prayers-status">
                          <span
                            className={
                              r.read ? 'prayers-chip' : 'prayers-chip prayers-chip--unread'
                            }
                          >
                            {r.read ? PRAYERS_TEXT.readLabel : PRAYERS_TEXT.unreadLabel}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            loading={saving.includes(r.id)}
                            onClick={() => void setRead(r.id, !r.read)}
                          >
                            {r.read ? PRAYERS_TEXT.markUnread : PRAYERS_TEXT.markRead}
                          </Button>
                          {markError === r.id && (
                            <span className="temple-error" role="alert">
                              {PRAYERS_TEXT.markFailed}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <Pagination page={page} pageCount={pages} onChange={(p) => void load(p, filters)} />
          )}
        </>
      )}
    </section>
  );
}
