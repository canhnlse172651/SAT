import { type PriceRow, STORE_TABS, formatNumber, genderLabel, itemName } from '@sat/shared';
import { useEffect, useState } from 'react';
import { useBlocker } from 'react-router';
import { Button, ConfirmDialog, ErrorState, Skeleton, TextField } from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { ItemArt } from '../chibi/ItemArt';
import { LibraryNav } from '../library/LibraryNav';
import { PRICES_TEXT, isDirty, usePricesStore } from './prices-store';
import { genderOf } from './store-view';
import './store.css';

/**
 * T28 "Giá Cửa hàng" (017 REQ-14, REQ-15, NFR-11): every Store item grouped in S24's tab order, its default, the
 * workspace price in a numeric text field, "Lưu" per row ("Chưa lưu" while it differs), "Khôi phục giá mặc định" with a
 * confirmation; a conflict keeps the typed value with "Tải lại"; leaving with unsaved rows asks first.
 */
export function PricesPage() {
  useDocumentTitle('Giá Cửa hàng');
  const status = usePricesStore((s) => s.status);
  const rows = usePricesStore((s) => s.rows);
  const drafts = usePricesStore((s) => s.drafts);
  const load = usePricesStore((s) => s.load);
  const discard = usePricesStore((s) => s.discard);
  const restore = usePricesStore((s) => s.restore);
  const [asking, setAsking] = useState<PriceRow | null>(null);

  useEffect(() => {
    discard();
    void load();
  }, [load, discard]);

  // AC-15.4: unsaved rows ask before another screen opens (and before the tab closes)
  const dirty = rows.some((r) => isDirty(r, drafts[r.id]));
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [dirty]);

  return (
    <section className="prices">
      <header className="page-head">
        <div className="page-head__text">
          <h1>Giá Cửa hàng</h1>
          <p className="page-sub">{PRICES_TEXT.intro}</p>
        </div>
      </header>
      <LibraryNav />

      {status === 'error' ? (
        <ErrorState title={PRICES_TEXT.loadError} message="" onRetry={() => void load()} />
      ) : status !== 'ok' ? (
        <Skeleton height={320} />
      ) : (
        STORE_TABS.map((tab) => {
          const group = rows.filter((r) => r.slot === tab.slot);
          if (group.length === 0) return null;
          return (
            <section
              key={tab.slot}
              className="prices__group"
              aria-labelledby={`prices-${tab.slot}`}
            >
              <h2 id={`prices-${tab.slot}`} className="prices__group-title">
                {tab.label}
              </h2>
              <ul className="prices__list">
                {group.map((row) => (
                  <PriceRowView
                    key={row.id}
                    row={row}
                    group={tab.label}
                    onRestore={() => setAsking(row)}
                  />
                ))}
              </ul>
            </section>
          );
        })
      )}

      <ConfirmDialog
        open={asking !== null}
        title="Khôi phục giá mặc định"
        message={asking ? PRICES_TEXT.restoreAsk(itemName(asking.id), asking.defaultPrice) : ''}
        confirmLabel="Khôi phục"
        cancelLabel="Hủy"
        onConfirm={() => {
          if (asking) void restore(asking.id);
          setAsking(null);
        }}
        onCancel={() => setAsking(null)}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Rời trang?"
        message={PRICES_TEXT.leave}
        confirmLabel="Rời trang"
        cancelLabel="Ở lại"
        tone="danger"
        onConfirm={() => {
          discard();
          blocker.proceed?.();
        }}
        onCancel={() => blocker.reset?.()}
      />
    </section>
  );
}

/** One item: art, name, group, gender (AC-20.1), "Cao cấp", "Mặc định: {p} xu", "Giá (xu)", "Chưa lưu", "Lưu", restore (AC-14.1). */
function PriceRowView({
  row,
  group,
  onRestore,
}: {
  row: PriceRow;
  group: string;
  onRestore: () => void;
}) {
  const draft = usePricesStore((s) => s.drafts[row.id]);
  const note = usePricesStore((s) => s.notes[row.id]);
  const saving = usePricesStore((s) => s.saving[row.id] ?? false);
  const setDraft = usePricesStore((s) => s.setDraft);
  const save = usePricesStore((s) => s.save);
  const reload = usePricesStore((s) => s.reload);
  const name = itemName(row.id);
  const dirty = isDirty(row, draft);

  return (
    <li className="prices__row" aria-label={name}>
      <ItemArt itemId={row.id} size={48} />
      <div className="prices__item">
        <span className="prices__name">{name}</span>
        <span className="small muted">{group}</span>
        <span className="small muted">Giới tính: {genderLabel(genderOf(row.id))}</span>
        {row.tier === 'premium' && <span className="store-detail__premium">Cao cấp</span>}
      </div>
      <span className="prices__default small">Mặc định: {formatNumber(row.defaultPrice)} xu</span>
      <form
        className="prices__edit"
        onSubmit={(e) => {
          e.preventDefault();
          if (dirty) void save(row.id);
        }}
      >
        <TextField
          label="Giá (xu)"
          aria-label={`Giá (xu) của ${name}`}
          inputMode="numeric"
          autoComplete="off"
          value={draft ?? String(row.price)}
          onChange={(e) => setDraft(row.id, e.target.value)}
          error={note && note.kind !== 'conflict' ? note.message : undefined}
        />
        <span className="prices__unsaved small" aria-live="polite">
          {dirty ? PRICES_TEXT.unsaved : ''}
        </span>
        <Button type="submit" disabled={!dirty} loading={saving} aria-label={`Lưu giá ${name}`}>
          Lưu
        </Button>
        <Button
          variant="ghost"
          disabled={!row.custom || saving}
          onClick={onRestore}
          aria-label={`Khôi phục giá mặc định của ${name}`}
        >
          Khôi phục giá mặc định
        </Button>
      </form>
      {note?.kind === 'conflict' && (
        <div className="prices__conflict" role="alert">
          <p className="err-msg">{note.message}</p>
          <Button variant="outline" size="sm" onClick={() => void reload(row.id)}>
            Tải lại
          </Button>
        </div>
      )}
    </li>
  );
}
