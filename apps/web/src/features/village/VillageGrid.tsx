import { useEffect, useRef } from 'react';
import { useProgressStore } from '../conversation/progress-store';
import { useStoryStore } from '../conversation/story-store';
import { topicBadge } from '../conversation/topic-badge';
import {
  VILLAGE_ITEMS,
  VILLAGE_TEXT,
  focusSoon,
  itemLabel,
  type ItemId,
  type VillageItem,
} from './village-items';

/** Flat pictures of the buildings for the 2D map (decoration; the card carries the name). */
function ItemPicture({ id }: { id: ItemId }) {
  return (
    <svg className="village-pic" viewBox="0 0 64 48" aria-hidden="true">
      <rect x="2" y="34" width="60" height="12" rx="6" className="village-pic__ground" />
      {id === 'runner' && (
        <>
          <rect x="6" y="36" width="52" height="5" className="village-pic__path" />
          <path d="M18 40 A14 14 0 0 1 46 40" className="village-pic__arch" />
          <path d="M12 38 V14 l12 4 -12 4" className="village-pic__flag" />
        </>
      )}
      {id === 'quiz' && (
        <>
          <rect x="14" y="16" width="36" height="22" className="village-pic__navy" />
          <rect x="12" y="13" width="40" height="4" className="village-pic__cyan" />
          <rect x="22" y="6" width="20" height="7" className="village-pic__board" />
        </>
      )}
      {id === 'store' && (
        <>
          <rect x="14" y="26" width="36" height="12" className="village-pic__wood" />
          <path d="M10 22 L14 12 H50 L54 22 Z" className="village-pic__awning" />
          <circle cx="54" cy="10" r="5" className="village-pic__gold" />
        </>
      )}
      {id === 'lucky' && (
        <>
          <rect x="16" y="22" width="32" height="16" className="village-pic__wall" />
          <path d="M12 22 L16 14 H48 L52 22 Z" className="village-pic__awning" />
          <rect x="22" y="6" width="20" height="7" rx="1" className="village-pic__awning" />
          <circle cx="32" cy="9.5" r="2.6" className="village-pic__gold" />
          <circle cx="13" cy="28" r="3" className="village-pic__awning" />
          <circle cx="51" cy="28" r="3" className="village-pic__awning" />
        </>
      )}
      {id.startsWith('conv') && (
        <>
          <rect x="16" y="18" width="32" height="20" className="village-pic__wall" />
          <path d="M12 19 L32 6 L52 19 Z" className="village-pic__roof" />
          <rect x="20" y="24" width="10" height="8" rx="1" className="village-pic__cyan" />
          <rect x="36" y="26" width="8" height="12" className="village-pic__wood" />
        </>
      )}
      {(id === 'soon1' || id === 'soon2' || id === 'soon3') && (
        <>
          <rect x="22" y="18" width="20" height="20" className="village-pic__wall" />
          <path
            d="M18 19 L32 4 L46 19 Z"
            className={id === 'soon3' ? 'village-pic__roof' : 'village-pic__purple'}
          />
          <rect x="28" y="26" width="8" height="7" rx="1" className="village-pic__gold" />
        </>
      )}
    </svg>
  );
}

/**
 * The 2D S26 (019 AC-11.3): without 3D, the buildings as a grid of cards in §7 order — picture, name, description, chip —
 * with the same actions as on the map.
 */
export function VillageGrid({
  playing,
  focusItem,
  busy,
  onSelect,
}: {
  playing: boolean;
  focusItem: ItemId | null;
  busy: boolean;
  onSelect: (item: VillageItem, el: HTMLElement | null) => void;
}) {
  const refs = useRef(new Map<ItemId, HTMLButtonElement>());
  const best = useProgressStore((st) => st.best);
  const story = useStoryStore((st) => st.progress);
  useEffect(() => {
    if (focusItem) focusSoon(() => refs.current.get(focusItem));
  }, [focusItem]);
  return (
    <div className="village-grid" data-village='{"scene":"2d"}'>
      <p className="village-grid__note">{VILLAGE_TEXT.no3d}</p>
      <ul className="village-grid__list" aria-label={VILLAGE_TEXT.listLabel}>
        {VILLAGE_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              ref={(el) => {
                if (el) refs.current.set(item.id, el);
                else refs.current.delete(item.id);
              }}
              className={`village-card village-card--${item.kind}`}
              data-item={item.id}
              data-store-opener={item.kind === 'store' ? 'village' : undefined}
              aria-label={itemLabel(item, playing, item.topic ? topicBadge(item.topic, best, story) : undefined)}
              onClick={(e) => {
                if (!busy) onSelect(item, e.currentTarget);
              }}
            >
              <ItemPicture id={item.id} />
              <span className="village-card__name">{item.name}</span>
              <span className="village-card__desc">{item.description}</span>
              {item.id === 'quiz' && playing && (
                <span className="village-label__chip">{VILLAGE_TEXT.playing}</span>
              )}
              {item.topic && (
                <span className="village-label__count">{topicBadge(item.topic, best, story)}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
