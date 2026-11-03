import {
  CHIBI_SLOTS,
  type DrawableFigure,
  PROFILE_MESSAGES as M,
  STORE_ITEMS,
  STORE_PATH,
  STORE_TABS,
  fitsBase,
  isWorn,
  itemName,
  toggleWorn,
} from '@sat/shared';
import { Button, ErrorState, Skeleton } from '../../components';
import { ItemArt } from '../chibi/ItemArt';

/**
 * "Trang bị của tôi" (AC-16.13 … AC-16.15, AC-16.20, AC-16.21, AC-16.24 … AC-16.29, AC-17.10): small square picture tiles
 * of the items the HV owns (017) that fit the figure's base (Nam / Nữ + Chung; every item, disabled, on the default
 * figure), grouped like the Store and in catalogue order. A tile is a toggle button: tap to wear, tap a worn one to take it
 * off. Its name shows as a label on focus / hover; "Cao cấp" is a star, "Đang mặc" a border with a check, and both are in
 * its accessible name (NFR-10).
 */
export function OwnedItemsGrid({
  figure,
  status,
  ids,
  disabled,
  onChange,
  onRetry,
  onStore,
}: {
  figure: DrawableFigure;
  status: 'idle' | 'loading' | 'ok' | 'error';
  ids: readonly string[];
  disabled: boolean;
  onChange: (f: DrawableFigure) => void;
  onRetry: () => void;
  /** "Đến Cửa hàng" (AC-16.15, AC-16.18) — the parent handles unsaved changes first (AC-17.6). */
  onStore: (path: string) => void;
}) {
  const owned = new Set(ids);
  const base = figure.base;
  const shown = (slot: (typeof STORE_ITEMS)[number]['slot'], option: string) =>
    base === 'neutral' || fitsBase(base, slot, option);
  const groups = STORE_TABS.map((tab) => ({
    ...tab,
    items: STORE_ITEMS.filter(
      (i) => i.slot === tab.slot && owned.has(i.id) && shown(i.slot, i.option),
    ),
  })).filter((g) => g.items.length > 0);
  const baseLabel =
    base === 'neutral' ? '' : (CHIBI_SLOTS.base.options.find((o) => o.id === base)?.label ?? '');

  return (
    <section className="fg-owned" aria-labelledby="fg-owned-title">
      <h3 id="fg-owned-title" className="fg-part__title">
        Trang bị của tôi
      </h3>
      {status === 'error' ? (
        <ErrorState title={M.itemsLoadError} message="" onRetry={onRetry} />
      ) : status !== 'ok' ? (
        <Skeleton height={120} />
      ) : groups.length === 0 ? (
        <div className="fg-owned__empty">
          {/* AC-16.15: nothing owned; AC-16.28: owned items, none for this base */}
          <p className="small">{owned.size === 0 ? M.noItems : M.noItemsForBase(baseLabel)}</p>
          <Button variant="outline" onClick={() => onStore(STORE_PATH)}>
            {M.toStore}
          </Button>
        </div>
      ) : (
        groups.map((g) => (
          <div key={g.slot} className="fg-owned__group">
            <h4 className="fg-group__title">{g.label}</h4>
            <ul className="fg-tiles">
              {g.items.map((item) => {
                const worn = isWorn(figure, item.slot, item.option);
                const name = itemName(item.id);
                // AC-16.27: e.g. "Vương miện, Cao cấp, Đang mặc"
                const label = [
                  name,
                  item.tier === 'premium' ? M.premium : null,
                  worn ? M.worn : null,
                ]
                  .filter(Boolean)
                  .join(', ');
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="fg-tile"
                      aria-pressed={worn}
                      aria-label={label}
                      data-item={item.id}
                      disabled={disabled}
                      onClick={() => onChange(toggleWorn(figure, item.slot, item.option))}
                    >
                      <ItemArt itemId={item.id} size={48} />
                      <span className="fg-tile__name" aria-hidden="true">
                        {name}
                      </span>
                      {item.tier === 'premium' && (
                        <svg className="fg-tile__star" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" />
                        </svg>
                      )}
                      {worn && (
                        <svg className="fg-tile__check" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m5 12 4.5 4.5L19 7" />
                        </svg>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
